# kk-office

A small spreadsheet that lives in a single HTML file. Nothing to install and no account: open it in a browser and start typing. The interface is in Croatian and English.

![Family budget example in kk-office, dark theme](docs/screenshot.png)

## Getting started

1. Download [sheet.html](sheet.html) and open it in your browser.
2. To switch the language, use the language button in the toolbar (top right, or under **⋮** in a narrow window).
3. To try the example, download [example-data-en.json](example-data-en.json) and load it with **Import**. It is a made-up family budget with several linked sheets.

**Import replaces all the sheets you have**, so make an **Export** first if you want to keep them.

## Features

- Several sheets, with formulas that can refer to other sheets: `=SUM(January!B2:B5)`
- 20 functions, including `SUM`, `AVERAGE`, `IF`, `ROUND` and `CONCAT`
- Bold, text size, alignment, background colours and lines
- Undo and redo, pasting cells from Excel, light and dark theme
- JSON export and import, CSV export, printing

The **Help** button in the app has short instructions.

## Where your data is kept

Everything is saved automatically, but only in the browser you are using. Clearing the browser's data can delete it, so make an **Export** from time to time. The data is also tied to the name of the HTML file: export before renaming it, then import afterwards.

## Hrvatski

Mala tablica u jednoj HTML datoteci, bez instalacije i računa. Preuzmite [sheet.html](sheet.html) i otvorite je u pregledniku. Za primjer preuzmite [example-data-hr.json](example-data-hr.json) i učitajte ga naredbom **Uvoz**, koja zamjenjuje sve postojeće sheetove. Podaci se spremaju samo u vašem pregledniku, zato povremeno napravite **Izvoz**.

## Disclaimer / Odricanje od odgovornosti

This software is provided "as is", without warranty of any kind. You use it at your own risk, and the author is not liable for any damage or loss of data resulting from its use.

Softver se daje „kakav jest”, bez ikakvog jamstva. Koristite ga na vlastitu odgovornost, a autor ne odgovara za štetu ni gubitak podataka nastao njegovom upotrebom.

## License / Licenca

[MIT](LICENSE) © 2026 Krešimir Kovač
