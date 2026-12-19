# हिन्दी और सुलभता

ऊपर **हिन्दी** दबाएँ। वापस जाने के लिए **English** चुनें। अगर ब्राउज़र में डेटा सहेजना चालू है तो ऐप अगली बार भी यही भाषा खोलेगा।

1. **खोजें** में नाम, क्षेत्र, पिन या कॉलेज कोड डालें। **प्रवेश पत्र** से भी केंद्र मिला सकते हैं।
2. प्रवेश पत्र से पूरा पता और गेट जाँचें। संस्थानों के नाम और पते मूल भाषा में रखे गए हैं।
3. **यात्रा बनाएँ** में भारतीय समय के अनुसार रिपोर्टिंग समय और यात्रा के मिनट भरें। यात्रा सहेजें।
4. **मेरी यात्राएँ** से परीक्षा दिवस खोलें। अनुमानित समय वास्तविक ट्रैफ़िक पर आधारित नहीं है।
5. परीक्षा के बाद **अपना अनुभव बताएँ** से रिपोर्ट भेजें। जो नहीं देखा उसे छोड़ दें।

## Accessibility checks

Use Tab to reach the skip link and Enter to focus centre search. Enter in search jumps to the results count. Use Tab and Shift+Tab to move through controls, Enter or Space on buttons and Escape to dismiss a dialog. Map actions also have select menus. The interface supports reduced motion and forced-colour focus outlines.

With Node, Chrome, playwright-core and axe-core available, run `node tests/hindi-test.cjs` for the narrow-screen keyboard and offline flow. Run `node tests/accessibility-test.cjs` to scan the home page, listing, family, planner, reader, metro, trips, backup, demo and feedback in both languages. These automated checks are limited to the rules and states exercised. They do not certify accessibility. Test on physical Android devices with TalkBack, large fonts and zoom before claiming device coverage.

The app keeps source spellings, identifiers and selected addresses unchanged. Some dynamic messages, source excerpts, browser controls, external services and owner tools may still appear in English. No translation service receives your inputs.
