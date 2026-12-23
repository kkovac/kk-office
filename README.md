# kk-office

A small spreadsheet and a small document editor, each in a single HTML file. Nothing to install and no account: open the file in a browser and start typing. The interface is in Croatian and English.

- [sheet.html](sheet.html): spreadsheet
- [doc.html](doc.html): document editor

## Spreadsheet

![Family budget example in the spreadsheet, dark theme](docs/screenshot-sheet.png)

### Getting started

1. Download [sheet.html](sheet.html) and open it in your browser.
2. To switch the language, use the language button in the toolbar (top right, or under **⋮** in a narrow window).
3. To try the example, download [sheet-example-en.json](sheet-example-en.json) and load it with **Import**. It is a made-up family budget with several linked sheets.

**Import replaces all the sheets you have**, so make an **Export** first if you want to keep them.

### Features

- Several sheets, with formulas that can refer to other sheets: `=SUM(January!B2:B5)`
- 20 functions, including `SUM`, `AVERAGE`, `IF`, `ROUND` and `CONCAT`
- Bold, text size, alignment, background colours and lines
- Undo and redo, pasting cells from Excel, light and dark theme
- JSON export and import, CSV export, printing

The **Help** button in the app has short instructions.

## Document editor

![Feature demo in the document editor, dark theme](docs/screenshot-doc.png)

### Getting started

1. Download [doc.html](doc.html) and open it in your browser.
2. To try the examples, download [doc-example-en.json](doc-example-en.json) and open it with **Import**. It holds four documents: a feature demo and useful commands for Linux, SQL Server (`sqlcmd`) and PostgreSQL (`psql`). **It replaces all the documents you have.**
3. For a Markdown example, open [doc-example-en.md](doc-example-en.md) the same way. It is added as a new document.

### Features

- Several documents, listed on the left
- Headings, bold, italic, strikethrough, links, quotes and code
- Bulleted, numbered and task lists, and simple tables
- Pasting from Word and the web, without colours, fonts and images
- Undo and redo, light and dark theme, word count, printing and PDF
- Opens and saves Markdown (`.md`)

**Export** saves all documents to one JSON file, and importing that file **replaces all the documents you have**. **MD** saves only the open document, as Markdown. Images are not supported: when you import Markdown with images, they stay as plain text.

## Where your data is kept

In both apps everything is saved automatically, but only in the browser you are using. Clearing the browser's data can delete it, so make an **Export** from time to time. The data is also tied to the name of the HTML file: export before renaming it, then import afterwards.

## Hrvatski

Mala tablica i mali uređivač dokumenata, svaki u jednoj HTML datoteci, bez instalacije i računa.

**Tablica:** preuzmite [sheet.html](sheet.html) i otvorite je u pregledniku. Za primjer preuzmite [sheet-example-hr.json](sheet-example-hr.json) i učitajte ga naredbom **Uvoz**, koja zamjenjuje sve postojeće sheetove.

**Dokumenti:** preuzmite [doc.html](doc.html) i otvorite ga u pregledniku. Za primjer preuzmite [doc-example-hr.md](doc-example-hr.md) i otvorite ga naredbom **Uvoz**, koja ga dodaje kao novi dokument. **Izvoz** sprema sve dokumente u jednu JSON datoteku, a njezin uvoz zamjenjuje sve postojeće. **MD** sprema samo otvoreni dokument, kao Markdown. Slike nisu podržane.

Podaci se spremaju samo u vašem pregledniku, zato povremeno napravite **Izvoz**.

## Disclaimer / Odricanje od odgovornosti

This software is provided "as is", without warranty of any kind. You use it at your own risk, and the author is not liable for any damage or loss of data resulting from its use.

Softver se daje „kakav jest”, bez ikakvog jamstva. Koristite ga na vlastitu odgovornost, a autor ne odgovara za štetu ni gubitak podataka nastao njegovom upotrebom.

## License / Licenca

[MIT](LICENSE) © 2026 Krešimir Kovač
