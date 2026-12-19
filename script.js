(() => {
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  const label = document.getElementById("themeLabel");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  if (toggle && label && themeColor) {
    function getSavedTheme() {
      try {
        const savedTheme = localStorage.getItem("profile-theme");
        return savedTheme === "light" || savedTheme === "dark"
          ? savedTheme
          : null;
      } catch {
        return null;
      }
    }

    function setTheme(theme) {
      const isDark = theme === "dark";
      root.dataset.theme = theme;
      label.textContent = isDark ? "Dark mode" : "Light mode";
      toggle.setAttribute(
        "aria-label",
        `Switch to ${isDark ? "light" : "dark"} mode`,
      );
      toggle.setAttribute("aria-pressed", String(isDark));
      themeColor.content = isDark ? "#090C16" : "#f5f7fb";

      try {
        localStorage.setItem("profile-theme", theme);
      } catch {
        // The toggle still works for this page load when storage is unavailable.
      }
    }

    const initialTheme =
      getSavedTheme() ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");

    setTheme(initialTheme);
    toggle.addEventListener("click", () => {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  const downloadButton = document.getElementById("downloadVCard");
  const downloadStatus = document.getElementById("downloadStatus");

  if (downloadButton) {
    function escapeVCardValue(value) {
      return value
        .replace(/\\/g, "\\\\")
        .replace(/\r\n|\r|\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");
    }

    function foldVCardLine(line) {
      const encoder = new TextEncoder();
      const foldedLines = [];
      let currentLine = "";
      let byteLength = 0;

      for (const character of line) {
        const characterBytes = encoder.encode(character).length;
        if (byteLength + characterBytes > 75) {
          foldedLines.push(currentLine);
          currentLine = ` ${character}`;
          byteLength = 1 + characterBytes;
        } else {
          currentLine += character;
          byteLength += characterBytes;
        }
      }

      foldedLines.push(currentLine);
      return foldedLines.join("\r\n");
    }

    function createVCard() {
      const fullName =
        document.getElementById("profileName")?.textContent.trim() ?? "";
      const title = document.querySelector(".role")?.textContent.trim() ?? "";
      const summary =
        document.querySelector(".summary")?.textContent.replace(/\s+/g, " ").trim() ??
        "";
      const skills = Array.from(document.querySelectorAll(".skill"), (skill) =>
        skill.textContent.trim(),
      );
      const nameParts = fullName.split(/\s+/).filter(Boolean);
      const familyName = nameParts.pop() ?? "";
      const givenName = nameParts.join(" ");
      const note = [
        summary,
        skills.length ? `Technical skills: ${skills.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVCardValue(familyName)};${escapeVCardValue(givenName)};;;`,
        `FN:${escapeVCardValue(fullName)}`,
        `TITLE:${escapeVCardValue(title)}`,
        `NOTE:${escapeVCardValue(note)}`,
        "END:VCARD",
      ]
        .map(foldVCardLine)
        .join("\r\n") + "\r\n";
    }

    downloadButton.addEventListener("click", () => {
      const contactName =
        document.getElementById("profileName")?.textContent.trim() ||
        "contact";
      const filename = `${contactName
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "")
        .toLowerCase() || "contact"}.vcf`;
      const vCardFile = new Blob([createVCard()], {
        type: "text/vcard;charset=utf-8",
      });
      const fileUrl = URL.createObjectURL(vCardFile);
      const downloadLink = document.createElement("a");

      downloadLink.href = fileUrl;
      downloadLink.download = filename;
      downloadLink.hidden = true;
      document.body.append(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);

      if (downloadStatus) {
        downloadStatus.textContent = `Contact card downloaded as ${filename}.`;
      }
    });
  }
})();
