function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('King’s Square Chess Championship')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getChessData() {
  try {
    // 1. Connect to your Mirror Sheet
    const ss = SpreadsheetApp.openById("1-2mT79RVH-hVqh9ETRp8wqf0SmKsXnOKUTWDo6X_0ZI");
    const sheet = ss.getSheetByName("Sheet1"); // Ensure your tab is named exactly "Sheet1"

    if (!sheet) {
      return { error: "Tab 'Sheet1' not found. Please verify the tab name at the bottom of your sheet." };
    }

    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return {}; // Return empty if there are no registrations yet

    data.shift(); // Remove the header row
    
    // 2. Prepare the container for your Web Page tabs
    let organizedData = {
      "U7": { "Boys": [], "Girls": [] },
      "U9": { "Boys": [], "Girls": [] },
      "U11": { "Boys": [], "Girls": [] },
      "U13": { "Boys": [], "Girls": [] },
      "O13": { "Boys": [], "Girls": [] }
    };

    // 3. THE DECISION SYSTEM: Process each row
    data.forEach(row => {
      let response = row[1] ? row[1].toString().trim() : ""; // Column B (The Answer)
      let fullName = row[2] ? row[2].toString().trim() : ""; // Column C (Name)
      let school = row[6] ? row[6].toString().trim() : "";   // Column G (School)

      if (response && fullName) {
        let ageGroup = "";
        let gender = "Boys"; // Default to Boys (This also safely catches the "Open" category)

        // --- AGE DECISION LOGIC ---
        // Checks the exact strings from your Column B and routes them
        if (response.includes("Under 7") || response.includes("Under 07")) {
          ageGroup = "U7";
        } else if (response.includes("Under 9") || response.includes("Under 09")) {
          ageGroup = "U9";
        } else if (response.includes("Under 11")) {
          ageGroup = "U11";
        } else if (response.includes("Under 13")) {
          ageGroup = "U13";
        } else if (response.includes("Over 13")) {
          ageGroup = "O13";
        }

        // --- GENDER DECISION LOGIC ---
        if (response.includes("Girls")) {
          gender = "Girls";
        }

        // --- EXECUTE DECISION ---
        // If a valid age group was found, push the details to that specific UI tab
        if (ageGroup !== "") {
          organizedData[ageGroup][gender].push({ name: fullName, school: school });
        }
      }
    });

    return organizedData;

  } catch (e) {
    return { error: e.toString() };
  }
}