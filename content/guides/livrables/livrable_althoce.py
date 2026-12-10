#!/usr/bin/env python3
"""Livrables Althoce : un fichier Excel (.xlsx) ou Word (.docx) propre, prêt à relire.

Usage : python3 livrable_althoce.py livrable.json

Le JSON décrit le fichier :

  Commun
    type          "xlsx" ou "docx"
    fichier       nom du fichier, sans espace (ex. Rapprochement-bancaire-2026-11.xlsx)
    titre         titre du document
    sous_titre    entreprise, périmètre, période
    donnees_au    date des données lues, AAAA-MM-JJ
    agent         nom de l'agent (ex. Rapprochement)

  Excel (type xlsx)
    chiffres      [[libellé, valeur, format], ...]   chiffres clés, onglet « Synthèse » en tête
    messages      ["...", ...]                        ce qu'il faut retenir, onglet « Synthèse »
    onglets       [{nom, colonnes, lignes, total, graphique, notes}, ...]
      colonnes    [[titre, format], ...]
      lignes      [[valeur, ...], ...]   une valeur par colonne, nombres en nombres (pas de texte)
      total       ["Titre de colonne", ...]   ligne de total en bas
      graphique   {"type": "ligne" ou "barres", "titre": "...", "x": "colonne", "series": ["colonne", ...]}
      notes       ["...", ...]   hypothèses ou remarques sous le tableau

  Word (type docx)
    pdf           true pour livrer aussi la version PDF (si LibreOffice est disponible)
    blocs         [{...}, ...] dans l'ordre :
      {"titre": "..."}                           intertitre
      {"texte": "..."}                           paragraphes séparés par une ligne vide ; « - » en début de ligne = puce
      {"puces": ["...", ...]}
      {"etapes": ["...", ...]}                   liste numérotée
      {"tableau": {"colonnes": [[titre, format], ...], "lignes": [[...], ...], "total": [...]}}
      {"encadre": "..."}                         point d'attention mis en valeur
      {"mail": {"a": "...", "objet": "...", "corps": "..."}}   brouillon de mail
      {"saut_de_page": true}

Formats de colonne : texte, euros (2 décimales), euros0 (sans décimale), nombre, pourcent (0,12 pour 12 %),
date (AAAA-MM-JJ), statut (Haute, Moyenne, Basse, Oui, Non… colorés), lien (adresse web).

Conçu par Althoce (althoce.com), cabinet de conseil & intégration IA.
"""

import datetime as _dt
import json
import os
import re
import shutil
import subprocess
import sys

BLEU = "2563EB"
ENCRE = "0F172A"
TEXTE = "1E293B"
GRIS = "64748B"
LIGNE = "E2E8F0"
ZEBRE = "F8FAFC"
ENTETE = "1E293B"
POLICE = "Calibri"

STATUTS = {
    "rouge": ("FEE2E2", "991B1B"),
    "orange": ("FEF3C7", "92400E"),
    "vert": ("DCFCE7", "166534"),
    "gris": ("F1F5F9", "334155"),
}
MOTS_STATUT = {
    "haute": "rouge", "élevée": "rouge", "elevee": "rouge", "bloquant": "rouge", "oui": "rouge",
    "en retard": "rouge", "mise en demeure à valider": "rouge", "critique": "rouge", "défavorable": "rouge",
    "moyenne": "orange", "à vérifier": "orange", "a verifier": "orange", "hypothèse à confirmer": "orange",
    "à confirmer": "orange", "appel": "orange", "date à vérifier": "orange", "fond": "orange",
    "basse": "gris", "non": "vert", "ok": "vert", "fait": "vert", "favorable": "vert", "calendrier": "gris",
    "mail": "gris", "à suivre": "gris", "donnée par la direction": "vert", "proposée": "orange",
    "à faire": "orange", "en cours": "gris", "déposé": "vert", "payé": "vert",
}


def erreur(message):
    sys.stderr.write("Livrable : " + message + "\n")
    sys.exit(1)


def chemin_sortie(nom):
    nom = re.sub(r"\s+", "-", nom.strip())
    if os.path.dirname(nom):
        dossier = os.path.dirname(nom)
    elif os.path.isdir("/mnt/user-data/outputs"):
        dossier = "/mnt/user-data/outputs"
    else:
        dossier = os.getcwd()
    os.makedirs(dossier, exist_ok=True)
    return os.path.join(dossier, os.path.basename(nom))


def en_date(v):
    if isinstance(v, (_dt.date, _dt.datetime)):
        return v
    if not isinstance(v, str):
        return v
    s = v.strip()
    for f in ("%Y-%m-%d", "%d/%m/%Y", "%d/%m/%y"):
        try:
            return _dt.datetime.strptime(s, f).date()
        except ValueError:
            pass
    return v


def en_nombre(v):
    if isinstance(v, bool) or v is None:
        return v
    if isinstance(v, (int, float)):
        return v
    if isinstance(v, str):
        s = v.strip().replace(" ", "").replace(" ", "").replace(" ", "").replace("€", "")
        pourcent = s.endswith("%")
        s = s.rstrip("%")
        if re.fullmatch(r"-?\d+(,\d+)?", s):
            s = s.replace(",", ".")
        elif re.fullmatch(r"-?\d{1,3}(\.\d{3})*(,\d+)?", s):
            s = s.replace(".", "").replace(",", ".")
        try:
            n = float(s)
            return n / 100 if pourcent else n
        except ValueError:
            return v
    return v


def date_fr(v):
    d = en_date(v)
    if isinstance(d, (_dt.date, _dt.datetime)):
        return d.strftime("%d/%m/%Y")
    return str(v) if v else ""


def nombre_fr(v, decimales):
    entier, _, dec = ("{:,.%df}" % decimales).format(abs(v)).partition(".")
    s = entier.replace(",", " ") + ("," + dec if dec else "")
    return ("-" if v < 0 else "") + s


def texte_cellule(v, fmt):
    """Valeur mise en forme à la française, pour Word"""
    if v is None or v == "":
        return ""
    if fmt in ("euros", "euros0", "nombre", "pourcent"):
        n = en_nombre(v)
        if isinstance(n, (int, float)):
            if fmt == "euros":
                return nombre_fr(n, 2) + " €"
            if fmt == "euros0":
                return nombre_fr(n, 0) + " €"
            if fmt == "pourcent":
                return nombre_fr(n * 100, 1) + " %"
            return nombre_fr(n, 0 if float(n).is_integer() else 2)
    if fmt == "date":
        return date_fr(v)
    return str(v)


def couleur_statut(v):
    if not isinstance(v, str):
        return None
    cle = v.strip().lower()
    if cle in MOTS_STATUT:
        return STATUTS[MOTS_STATUT[cle]]
    for mot, c in MOTS_STATUT.items():
        if len(mot) > 3 and cle.startswith(mot):
            return STATUTS[c]
    return None


def colonnes_de(spec_colonnes):
    cols = []
    for c in spec_colonnes:
        if isinstance(c, str):
            cols.append((c, "texte"))
        else:
            cols.append((str(c[0]), (c[1] if len(c) > 1 else "texte") or "texte"))
    return cols


def ligne_info(spec):
    morceaux = []
    if spec.get("donnees_au"):
        morceaux.append("Données au " + date_fr(spec["donnees_au"]))
    morceaux.append("préparé le " + _dt.date.today().strftime("%d/%m/%Y"))
    return " · ".join(morceaux)


def signature(spec):
    agent = spec.get("agent")
    debut = "Préparé avec l'agent " + agent if agent else "Préparé avec l'IA"
    return debut + " · Althoce · althoce.com"


# ───────────────────────────── Excel ─────────────────────────────

FORMATS_XLSX = {
    "euros": '#,##0.00\\ "€";[Red]\\-#,##0.00\\ "€";"–"',
    "euros0": '#,##0\\ "€";[Red]\\-#,##0\\ "€";"–"',
    "nombre": "#,##0.##;[Red]\\-#,##0.##;0",
    "pourcent": "0.0\\ %;[Red]\\-0.0\\ %;0\\ %",
    "date": "dd/mm/yyyy",
}


def xlsx(spec, chemin):
    try:
        from openpyxl import Workbook
        from openpyxl.chart import BarChart, LineChart, Reference
        from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
        from openpyxl.utils import get_column_letter
        from openpyxl.worksheet.properties import PageSetupProperties
    except ImportError:
        erreur("openpyxl est absent. Installe-le (pip install openpyxl) puis relance.")

    fin = Side(style="thin", color=LIGNE)
    trait_bleu = Side(style="medium", color=BLEU)
    bordure = Border(bottom=fin)

    def police(taille=10.5, gras=False, couleur=TEXTE, italique=False):
        return Font(name=POLICE, size=taille, bold=gras, color=couleur, italic=italique)

    def entete_feuille(ws, ncols, sous_titre=None):
        largeur = max(ncols, 3)
        ws.cell(row=1, column=1, value=spec.get("titre", "")).font = police(16, True, ENCRE)
        marque = ws.cell(row=1, column=largeur, value="althoce.")
        marque.font = police(10, True, BLEU)
        marque.alignment = Alignment(horizontal="right", vertical="center")
        st = sous_titre if sous_titre is not None else spec.get("sous_titre", "")
        ws.cell(row=2, column=1, value=st).font = police(10.5, False, GRIS)
        ws.cell(row=3, column=1, value=ligne_info(spec)).font = police(9, False, GRIS)
        for c in range(1, largeur + 1):
            ws.cell(row=3, column=c).border = Border(bottom=trait_bleu)
        ws.row_dimensions[1].height = 24
        ws.sheet_view.showGridLines = False

    def impression(ws, ncols, ligne_titres=None):
        ws.page_setup.orientation = "landscape" if ncols > 5 else "portrait"
        ws.page_setup.paperSize = ws.PAPERSIZE_A4
        ws.page_setup.fitToWidth = 1
        ws.page_setup.fitToHeight = 0
        ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
        ws.page_margins.left = ws.page_margins.right = 0.5
        ws.page_margins.top = ws.page_margins.bottom = 0.6
        if ligne_titres:
            ws.print_title_rows = "%d:%d" % (ligne_titres, ligne_titres)
        ws.oddFooter.left.text = signature(spec)
        ws.oddFooter.left.size = 8
        ws.oddFooter.left.color = GRIS
        ws.oddFooter.right.text = "Page &P / &N"
        ws.oddFooter.right.size = 8
        ws.oddFooter.right.color = GRIS

    def pied(ws, ligne):
        ws.cell(row=ligne, column=1, value=signature(spec)).font = police(8, False, GRIS, True)

    def ecrire_valeur(cellule, v, fmt):
        if fmt == "date":
            v = en_date(v)
        elif fmt in ("euros", "euros0", "nombre", "pourcent"):
            v = en_nombre(v)
        if fmt == "lien" and isinstance(v, str) and v.startswith("http"):
            cellule.value = v
            cellule.hyperlink = v
            cellule.font = Font(name=POLICE, size=10, color=BLEU, underline="single")
            return
        cellule.value = v
        if fmt in FORMATS_XLSX and not isinstance(v, str):
            cellule.number_format = FORMATS_XLSX[fmt]

    def largeurs(ws, cols, lignes, premiere=1, minimum=10, maximum=55):
        for i, (titre, fmt) in enumerate(cols):
            longueurs = [len(titre)]
            for l in lignes:
                if i < len(l) and l[i] is not None:
                    longueurs.append(len(texte_cellule(l[i], fmt)))
            longueurs.sort()
            # la plus longue valeur, sans laisser une valeur isolée élargir toute la colonne
            reference = longueurs[-1] if len(longueurs) < 5 else max(longueurs[int(len(longueurs) * 0.9)], len(titre))
            w = min(max(reference + 3, minimum), maximum)
            if fmt in ("euros", "euros0"):
                w = max(w, 14)
            ws.column_dimensions[get_column_letter(premiere + i)].width = w

    wb = Workbook()
    wb.remove(wb.active)
    wb.properties.creator = signature(spec)
    wb.properties.title = spec.get("titre", "")
    wb.properties.subject = spec.get("sous_titre", "")

    chiffres = spec.get("chiffres") or []
    messages = spec.get("messages") or []
    if chiffres or messages:
        ws = wb.create_sheet("Synthèse")
        entete_feuille(ws, 3)
        ws.column_dimensions["A"].width = 46
        ws.column_dimensions["B"].width = 22
        ws.column_dimensions["C"].width = 30
        ligne = 5
        if chiffres:
            ws.cell(row=ligne, column=1, value="Chiffres clés").font = police(9, True, GRIS)
            ligne += 1
            for item in chiffres:
                libelle = item[0]
                valeur = item[1] if len(item) > 1 else ""
                fmt = item[2] if len(item) > 2 else ("euros" if isinstance(valeur, (int, float)) else "texte")
                a = ws.cell(row=ligne, column=1, value=libelle)
                a.font = police(11, False, TEXTE)
                b = ws.cell(row=ligne, column=2)
                ecrire_valeur(b, valeur, fmt)
                b.font = police(12, True, ENCRE)
                b.alignment = Alignment(horizontal="right")
                for c in (1, 2):
                    ws.cell(row=ligne, column=c).border = bordure
                ws.row_dimensions[ligne].height = 20
                ligne += 1
            ligne += 1
        if messages:
            ws.cell(row=ligne, column=1, value="À retenir").font = police(9, True, GRIS)
            ligne += 1
            for m in messages:
                ws.merge_cells(start_row=ligne, start_column=1, end_row=ligne, end_column=3)
                c = ws.cell(row=ligne, column=1, value="•  " + str(m))
                c.font = police(11, False, TEXTE)
                c.alignment = Alignment(wrap_text=True, vertical="top")
                ws.row_dimensions[ligne].height = 16 * max(1, -(-len(str(m)) // 100)) + 4
                ligne += 1
        pied(ws, ligne + 1)
        impression(ws, 3)

    onglets = spec.get("onglets") or []
    if not onglets and not (chiffres or messages):
        erreur("aucun onglet à écrire : ajoute « onglets » au JSON.")
    noms = set()
    for o in onglets:
        nom = re.sub(r"[\[\]\*\?/\\:]", " ", str(o.get("nom") or "Feuille")).strip()[:31] or "Feuille"
        base, k = nom, 2
        while nom in noms:
            nom = (base[:28] + " " + str(k))
            k += 1
        noms.add(nom)
        ws = wb.create_sheet(nom)
        cols = colonnes_de(o.get("colonnes") or [])
        if not cols:
            erreur("l'onglet « %s » n'a pas de colonnes." % nom)
        lignes = o.get("lignes") or []
        n = len(cols)
        entete_feuille(ws, n, o.get("sous_titre"))
        h = 5
        for j, (titre, fmt) in enumerate(cols, start=1):
            c = ws.cell(row=h, column=j, value=titre)
            c.font = police(10, True, "FFFFFF")
            c.fill = PatternFill("solid", fgColor=ENTETE)
            c.alignment = Alignment(
                horizontal="right" if fmt in ("euros", "euros0", "nombre", "pourcent") else "left",
                vertical="center", wrap_text=True,
            )
        ws.row_dimensions[h].height = 22
        for i, l in enumerate(lignes):
            r = h + 1 + i
            for j, (titre, fmt) in enumerate(cols, start=1):
                v = l[j - 1] if j - 1 < len(l) else None
                c = ws.cell(row=r, column=j)
                ecrire_valeur(c, v, fmt)
                if c.font is None or c.font.color is None or c.font.color.rgb != "00" + BLEU:
                    c.font = police(10)
                c.border = bordure
                c.alignment = Alignment(
                    vertical="top",
                    wrap_text=fmt == "texte",
                    horizontal="right" if fmt in ("euros", "euros0", "nombre", "pourcent") else ("center" if fmt in ("date", "statut") else "left"),
                )
                if i % 2 == 1:
                    c.fill = PatternFill("solid", fgColor=ZEBRE)
                if fmt == "statut":
                    couleur = couleur_statut(v)
                    if couleur:
                        c.fill = PatternFill("solid", fgColor=couleur[0])
                        c.font = police(10, True, couleur[1])
        derniere = h + len(lignes)
        totaux = [t for t in (o.get("total") or []) if t in [x[0] for x in cols]]
        if totaux and lignes:
            r = derniere + 1
            ws.cell(row=r, column=1, value="Total").font = police(10, True, ENCRE)
            for j, (titre, fmt) in enumerate(cols, start=1):
                c = ws.cell(row=r, column=j)
                c.border = Border(top=Side(style="thin", color=ENCRE), bottom=Side(style="double", color=ENCRE))
                if titre in totaux:
                    lettre = get_column_letter(j)
                    c.value = "=SUM(%s%d:%s%d)" % (lettre, h + 1, lettre, derniere)
                    c.number_format = FORMATS_XLSX.get(fmt, FORMATS_XLSX["nombre"])
                    c.font = police(10, True, ENCRE)
                    c.alignment = Alignment(horizontal="right")
            fin_tableau = r
        else:
            fin_tableau = derniere
        if lignes:
            ws.freeze_panes = ws.cell(row=h + 1, column=1)
            ws.auto_filter.ref = "A%d:%s%d" % (h, get_column_letter(n), derniere)
        else:
            ws.cell(row=h + 1, column=1, value="Aucune ligne.").font = police(10, False, GRIS, True)
            fin_tableau = h + 1
        largeurs(ws, cols, lignes)
        ligne = fin_tableau + 2
        for note in o.get("notes") or []:
            ws.merge_cells(start_row=ligne, start_column=1, end_row=ligne, end_column=max(n, 3))
            c = ws.cell(row=ligne, column=1, value=str(note))
            c.font = police(9.5, False, GRIS, True)
            c.alignment = Alignment(wrap_text=True, vertical="top")
            largeur_totale = sum(ws.column_dimensions[get_column_letter(j)].width or 10 for j in range(1, max(n, 3) + 1))
            ws.row_dimensions[ligne].height = 14 * max(1, -(-len(str(note)) // max(int(largeur_totale), 40))) + 3
            ligne += 1
        pied(ws, ligne + 1)

        g = o.get("graphique")
        titres = [x[0] for x in cols]
        if g and lignes and g.get("x") in titres:
            series = [s for s in (g.get("series") or []) if s in titres]
            if series:
                graphique = BarChart() if g.get("type") == "barres" else LineChart()
                graphique.title = g.get("titre") or ""
                graphique.height = 8.5
                graphique.width = 17
                graphique.legend.position = "b"
                graphique.y_axis.majorGridlines.spPr = None
                graphique.y_axis.delete = False
                graphique.x_axis.delete = False
                couleurs = [BLEU, "94A3B8", "0F766E", "F59E0B"]
                for k, s in enumerate(series):
                    j = titres.index(s) + 1
                    ref = Reference(ws, min_col=j, min_row=h, max_row=derniere)
                    graphique.add_data(ref, titles_from_data=True)
                    serie = graphique.series[-1]
                    if isinstance(graphique, LineChart):
                        serie.graphicalProperties.line.solidFill = couleurs[k % len(couleurs)]
                        serie.graphicalProperties.line.width = 28000
                        serie.smooth = False
                    else:
                        serie.graphicalProperties.solidFill = couleurs[k % len(couleurs)]
                        serie.graphicalProperties.line.solidFill = couleurs[k % len(couleurs)]
                jx = titres.index(g["x"]) + 1
                graphique.set_categories(Reference(ws, min_col=jx, min_row=h + 1, max_row=derniere))
                ws.add_chart(graphique, "A%d" % (ligne + 3))
        impression(ws, n, h)

    wb.active = 0
    wb.save(chemin)
    return [chemin]


# ───────────────────────────── Word ─────────────────────────────


def docx(spec, chemin):
    try:
        from docx import Document
        from docx.enum.section import WD_ORIENT
        from docx.enum.table import WD_TABLE_ALIGNMENT
        from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
        from docx.oxml import OxmlElement
        from docx.oxml.ns import qn
        from docx.shared import Cm, Pt, RGBColor
    except ImportError:
        erreur("python-docx est absent. Installe-le (pip install python-docx) puis relance.")

    def rgb(h):
        return RGBColor.from_string(h)

    def police_style(style, taille, gras=False, couleur=TEXTE):
        style.font.name = POLICE
        style.font.size = Pt(taille)
        style.font.bold = gras
        style.font.color.rgb = rgb(couleur)
        rpr = style.element.get_or_add_rPr()
        fonts = rpr.find(qn("w:rFonts"))
        if fonts is None:
            fonts = OxmlElement("w:rFonts")
            rpr.append(fonts)
        for attr in ("w:asciiTheme", "w:hAnsiTheme", "w:eastAsiaTheme", "w:cstheme"):
            if fonts.get(qn(attr)) is not None:
                del fonts.attrib[qn(attr)]
        for attr in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"):
            fonts.set(qn(attr), POLICE)

    def ombre(cellule, couleur):
        tcpr = cellule._tc.get_or_add_tcPr()
        shd = OxmlElement("w:shd")
        shd.set(qn("w:val"), "clear")
        shd.set(qn("w:color"), "auto")
        shd.set(qn("w:fill"), couleur)
        tcpr.append(shd)

    def bordures_cellule(cellule, **cotes):
        tcpr = cellule._tc.get_or_add_tcPr()
        b = OxmlElement("w:tcBorders")
        for cote, (taille, couleur) in cotes.items():
            e = OxmlElement("w:" + cote)
            e.set(qn("w:val"), "single" if taille else "nil")
            if taille:
                e.set(qn("w:sz"), str(taille))
                e.set(qn("w:color"), couleur)
            b.append(e)
        tcpr.append(b)

    def marges_cellule(cellule, haut=60, bas=60, gauche=100, droite=100):
        tcpr = cellule._tc.get_or_add_tcPr()
        m = OxmlElement("w:tcMar")
        for cote, v in (("top", haut), ("bottom", bas), ("start", gauche), ("end", droite)):
            e = OxmlElement("w:" + cote)
            e.set(qn("w:w"), str(v))
            e.set(qn("w:type"), "dxa")
            m.append(e)
        tcpr.append(m)

    def pleine_largeur(table, largeurs_col):
        """Tableau sur toute la largeur utile, colonnes fixes (Word, LibreOffice, Google Docs)"""
        table.autofit = False
        tblpr = table._tbl.tblPr
        w = tblpr.find(qn("w:tblW"))
        if w is None:
            w = OxmlElement("w:tblW")
            tblpr.append(w)
        w.set(qn("w:type"), "dxa")
        w.set(qn("w:w"), str(int(sum(largeurs_col) / 635)))
        disposition = OxmlElement("w:tblLayout")
        disposition.set(qn("w:type"), "fixed")
        tblpr.append(disposition)
        for col, largeur in zip(table._tbl.tblGrid.gridCol_lst, largeurs_col):
            col.w = largeur
        for ligne in table.rows:
            for cellule, largeur in zip(ligne.cells, largeurs_col):
                cellule.width = largeur

    def sans_bordures(table):
        tblpr = table._tbl.tblPr
        b = OxmlElement("w:tblBorders")
        for cote in ("top", "left", "bottom", "right", "insideH", "insideV"):
            e = OxmlElement("w:" + cote)
            e.set(qn("w:val"), "nil")
            b.append(e)
        tblpr.append(b)

    def trait_bas(paragraphe, couleur=BLEU, taille=8):
        ppr = paragraphe._p.get_or_add_pPr()
        bdr = OxmlElement("w:pBdr")
        bas = OxmlElement("w:bottom")
        bas.set(qn("w:val"), "single")
        bas.set(qn("w:sz"), str(taille))
        bas.set(qn("w:space"), "4")
        bas.set(qn("w:color"), couleur)
        bdr.append(bas)
        ppr.append(bdr)

    def champ_page(paragraphe):
        run = paragraphe.add_run()
        debut = OxmlElement("w:fldChar")
        debut.set(qn("w:fldCharType"), "begin")
        instr = OxmlElement("w:instrText")
        instr.set(qn("xml:space"), "preserve")
        instr.text = "PAGE"
        fin = OxmlElement("w:fldChar")
        fin.set(qn("w:fldCharType"), "end")
        run._r.append(debut)
        run._r.append(instr)
        run._r.append(fin)
        run.font.size = Pt(8)
        run.font.color.rgb = rgb(GRIS)

    def espacement(p, avant=0, apres=4, interligne=1.15):
        pf = p.paragraph_format
        pf.space_before = Pt(avant)
        pf.space_after = Pt(apres)
        pf.line_spacing = interligne

    doc = Document()
    sec = doc.sections[0]
    sec.orientation = WD_ORIENT.PORTRAIT
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.left_margin = sec.right_margin = Cm(2)
    sec.top_margin = Cm(1.8)
    sec.bottom_margin = Cm(1.6)
    sec.header_distance = Cm(0.9)
    sec.footer_distance = Cm(0.8)
    largeur_utile = sec.page_width - sec.left_margin - sec.right_margin

    police_style(doc.styles["Normal"], 10.5)
    espacement(doc.styles["Normal"], 0, 4)
    for nom_style in ("List Bullet", "List Number"):
        police_style(doc.styles[nom_style], 10.5)
    police_style(doc.styles["Heading 2"], 12.5, True, ENCRE)
    doc.styles["Heading 2"].paragraph_format.space_before = Pt(14)
    doc.styles["Heading 2"].paragraph_format.space_after = Pt(5)
    doc.styles["Heading 2"].paragraph_format.keep_with_next = True

    doc.core_properties.author = signature(spec)
    doc.core_properties.title = spec.get("titre", "")
    doc.core_properties.subject = spec.get("sous_titre", "")

    # en-tête discret : la marque à droite ; pied : la signature et le numéro de page
    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = hp.add_run("althoce.")
    r.bold = True
    r.font.size = Pt(9)
    r.font.color.rgb = rgb(BLEU)
    fp = sec.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = fp.add_run(signature(spec) + "   ·   page ")
    r.font.size = Pt(8)
    r.font.color.rgb = rgb(GRIS)
    champ_page(fp)

    p = doc.add_paragraph()
    espacement(p, 0, 2, 1.0)
    r = p.add_run(spec.get("titre", ""))
    r.bold = True
    r.font.size = Pt(20)
    r.font.color.rgb = rgb(ENCRE)
    if spec.get("sous_titre"):
        p = doc.add_paragraph()
        espacement(p, 0, 1)
        r = p.add_run(spec["sous_titre"])
        r.font.size = Pt(11)
        r.font.color.rgb = rgb(GRIS)
    p = doc.add_paragraph()
    espacement(p, 0, 10)
    r = p.add_run(ligne_info(spec))
    r.font.size = Pt(9)
    r.font.color.rgb = rgb(GRIS)
    trait_bas(p)

    def paragraphe_riche(texte, style=None):
        p = doc.add_paragraph(style=style)
        morceaux = re.split(r"(\*\*[^*]+\*\*)", texte)
        for m in morceaux:
            if m.startswith("**") and m.endswith("**") and len(m) > 4:
                run = p.add_run(m[2:-2])
                run.bold = True
            elif m:
                p.add_run(m)
        return p

    def tableau(t):
        cols = colonnes_de(t.get("colonnes") or [])
        lignes = t.get("lignes") or []
        if not cols:
            return
        table = doc.add_table(rows=1, cols=len(cols))
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        sans_bordures(table)
        numerique = [fmt in ("euros", "euros0", "nombre", "pourcent") for _, fmt in cols]
        longueurs = []
        for i, (titre, fmt) in enumerate(cols):
            ls = [len(texte_cellule(l[i], fmt)) for l in lignes if i < len(l)] or [0]
            mot_titre = max(len(m) for m in titre.split()) if titre.split() else 4
            if numerique[i] or fmt in ("date", "statut"):
                longueurs.append(max(max(ls), mot_titre, 7) + 1)
            else:
                longueurs.append(min(max(max(ls), len(titre), 12), 42))
        total_long = float(sum(longueurs))
        largeurs_col = [int(largeur_utile * (x / total_long)) for x in longueurs]

        def remplir(cellule, texte, j, gras=False, couleur=TEXTE, fond=None, taille=9.5):
            cellule.width = largeurs_col[j]
            marges_cellule(cellule)
            p = cellule.paragraphs[0]
            espacement(p, 0, 0, 1.05)
            p.alignment = WD_ALIGN_PARAGRAPH.RIGHT if numerique[j] else WD_ALIGN_PARAGRAPH.LEFT
            run = p.add_run(texte)
            run.font.size = Pt(taille)
            run.bold = gras
            run.font.color.rgb = rgb(couleur)
            if fond:
                ombre(cellule, fond)

        for j, (titre, _) in enumerate(cols):
            remplir(table.rows[0].cells[j], titre, j, True, "FFFFFF", ENTETE, 9)
        trpr = table.rows[0]._tr.get_or_add_trPr()
        rep = OxmlElement("w:tblHeader")
        rep.set(qn("w:val"), "true")
        trpr.append(rep)
        for i, l in enumerate(lignes):
            cells = table.add_row().cells
            for j, (_, fmt) in enumerate(cols):
                v = l[j] if j < len(l) else ""
                texte = texte_cellule(v, fmt)
                fond = ZEBRE if i % 2 == 1 else None
                couleur = TEXTE
                gras = False
                if fmt == "statut":
                    c = couleur_statut(v)
                    if c:
                        fond, couleur, gras = c[0], c[1], True
                n = en_nombre(v) if numerique[j] else None
                if isinstance(n, (int, float)) and n < 0:
                    couleur = "B91C1C"
                remplir(cells[j], texte, j, gras, couleur, fond)
                bordures_cellule(cells[j], bottom=(4, LIGNE))
        totaux = [x for x in (t.get("total") or []) if x in [c[0] for c in cols]]
        if totaux and lignes:
            cells = table.add_row().cells
            for j, (titre, fmt) in enumerate(cols):
                if titre in totaux:
                    somme = sum(x for x in (en_nombre(l[j]) for l in lignes if j < len(l)) if isinstance(x, (int, float)))
                    texte = texte_cellule(somme, fmt)
                else:
                    texte = "Total" if j == 0 else ""
                remplir(cells[j], texte, j, True, ENCRE)
                bordures_cellule(cells[j], top=(8, ENCRE))
        pleine_largeur(table, largeurs_col)
        doc.add_paragraph().paragraph_format.space_after = Pt(2)

    def encadre(texte, fond="EFF4FF", bord=BLEU):
        table = doc.add_table(rows=1, cols=1)
        sans_bordures(table)
        cellule = table.rows[0].cells[0]
        pleine_largeur(table, [largeur_utile])
        ombre(cellule, fond)
        bordures_cellule(cellule, left=(24, bord))
        marges_cellule(cellule, 120, 120, 200, 200)
        premier = True
        for bloc in str(texte).split("\n"):
            p = cellule.paragraphs[0] if premier else cellule.add_paragraph()
            premier = False
            espacement(p, 0, 2)
            for m in re.split(r"(\*\*[^*]+\*\*)", bloc):
                if not m:
                    continue
                gras = m.startswith("**") and m.endswith("**") and len(m) > 4
                run = p.add_run(m[2:-2] if gras else m)
                run.bold = gras
                run.font.size = Pt(10)
        doc.add_paragraph().paragraph_format.space_after = Pt(2)

    for bloc in spec.get("blocs") or []:
        if bloc.get("saut_de_page"):
            doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
        if bloc.get("titre"):
            doc.add_heading(bloc["titre"], level=2)
        if bloc.get("texte"):
            for para in re.split(r"\n\s*\n", str(bloc["texte"]).strip()):
                lignes_para = para.split("\n")
                if all(l.strip().startswith(("- ", "• ")) for l in lignes_para):
                    for l in lignes_para:
                        paragraphe_riche(l.strip()[2:], "List Bullet")
                else:
                    paragraphe_riche(" ".join(l.strip() for l in lignes_para))
        for x in bloc.get("puces") or []:
            paragraphe_riche(str(x), "List Bullet")
        for x in bloc.get("etapes") or []:
            paragraphe_riche(str(x), "List Number")
        if bloc.get("tableau"):
            tableau(bloc["tableau"])
        if bloc.get("encadre"):
            encadre(bloc["encadre"])
        if bloc.get("mail"):
            m = bloc["mail"]
            entete = []
            if m.get("a"):
                entete.append("**À :** " + str(m["a"]))
            if m.get("objet"):
                entete.append("**Objet :** " + str(m["objet"]))
            encadre("\n".join(entete), "F1F5F9", "94A3B8")
            # dans un mail, chaque retour à la ligne compte (formule de politesse, signature)
            for para in re.split(r"\n\s*\n", str(m.get("corps", "")).strip()):
                lignes_mail = [l.strip() for l in para.split("\n")]
                p = paragraphe_riche(lignes_mail[0])
                for l in lignes_mail[1:]:
                    p.add_run().add_break()
                    p.add_run(l)
            doc.add_paragraph().paragraph_format.space_after = Pt(6)

    doc.save(chemin)
    sorties = [chemin]
    if spec.get("pdf"):
        moteur = shutil.which("soffice") or shutil.which("libreoffice")
        if moteur:
            try:
                subprocess.run(
                    [moteur, "--headless", "--convert-to", "pdf", "--outdir", os.path.dirname(chemin) or ".", chemin],
                    check=True, capture_output=True, timeout=180,
                )
                pdf = os.path.splitext(chemin)[0] + ".pdf"
                if os.path.exists(pdf):
                    sorties.append(pdf)
            except Exception as e:  # le Word reste livré
                sys.stderr.write("PDF non créé : %s\n" % e)
        else:
            sys.stderr.write("PDF non créé : LibreOffice est absent. Le fichier Word est livré.\n")
    return sorties


def main():
    if len(sys.argv) != 2:
        erreur("usage : python3 livrable_althoce.py livrable.json")
    with open(sys.argv[1], encoding="utf-8") as f:
        spec = json.load(f)
    genre = spec.get("type") or os.path.splitext(spec.get("fichier", ""))[1].lstrip(".")
    if genre not in ("xlsx", "docx"):
        erreur("« type » doit valoir xlsx ou docx.")
    nom = spec.get("fichier") or re.sub(r"[^\w-]+", "-", spec.get("titre", "livrable")).strip("-") + "." + genre
    if not nom.lower().endswith("." + genre):
        nom += "." + genre
    chemin = chemin_sortie(nom)
    sorties = xlsx(spec, chemin) if genre == "xlsx" else docx(spec, chemin)
    for s in sorties:
        print("Fichier créé : " + s)


if __name__ == "__main__":
    main()
