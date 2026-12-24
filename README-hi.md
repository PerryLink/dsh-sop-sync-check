# dsh-sop-sync-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,154** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-sop-sync-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-sop-sync-check` मानक संचालन प्रक्रिया (SOP) रजिस्टरों की संदर्भित PFMEA और Control Plan रिकॉर्ड के साथ जांच करने वाला ऑफ़लाइन, केवल-पठन DeepSeek Harness प्लगइन है। `sop_sync_check` टूल द्वारा यह SOP ID, क्रॉस-दस्तावेज़ संस्करण संरेखण, प्रक्रिया पैरामीटर सहिष्णुता, ऑपरेशन संख्या विशिष्टता, उत्पाद हेडर और संशोधन तिथियां सत्यापित करता है।

![dsh-sop-sync-check tool card](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **मानक और ऑडिट सीमा सूचना**: बंडल नियम IATF 16949 और ऑटोमोटिव कोर टूल मैनुअल (APQP, PFMEA, Control Plan) के सामान्य सिद्धांतों पर आधारित हैं। शाब्दिक खंड शामिल न होने से प्रत्येक नियम का `excerpt` अंतराल स्पष्ट करता है और गंभीरता `warn` तक सीमित रखता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. रिपॉजिटरी रूट से अंतर्निहित नमूना चलाएं:

```bash
node samples/quickstart/run.mjs --json
```

3. `samples/quickstart/input/SS-001-unsafe.json` पर अपेक्षित आउटपुट `issueCount: 2` (`warn: 2`) और `skippedCount: 1` है।

![Quickstart output](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **SOP और क्रॉस-संदर्भ पूर्णता (`SS-001`, `SS-002`)**: जांचता है कि प्रत्येक पंक्ति में `sopNo` और PFMEA या Control Plan संदर्भ हो।
- **संस्करण समन्वयन जांच (`SS-003`)**: स्पष्ट उपसर्गों (`V`, `VER`, `REV`, `版本`, `版次`) का उपयोग कर संस्करण तुलना करता है।
- **सहिष्णुता युग्मन और ऑपरेशन विशिष्टता (`SS-004`, `SS-005`)**: पैरामीटर वाली पंक्तियों में सहिष्णुता और प्रत्येक SOP में अद्वितीय ऑपरेशन संख्या जांचता है।
- **उत्पाद हेडर और संशोधन तिथि सत्यापन (`SS-006`, `SS-007`)**: हेडर में `productNo`/`productName` और वैध गैर-भविष्य तिथियां जांचता है।

## यह कैसे काम करता है

![dsh-sop-sync-check workflow](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. `file` पथ या इनलाइन `material` JSON के साथ YAML नियम फ़ाइल लेता है।
2. सभी 7 नियमों का मूल्यांकन करके स्थान, फ़ील्ड, संदर्भ और `excerpt` अंतराल सूचना दर्ज करता है।
3. संरचित गणना (`issueCount`, `summary`, `skippedCount`) और विस्तृत निष्कर्ष लौटाता है।

## कमांड, टूल और UI

यह प्लगइन DeepSeek Harness में एक केवल-पठन टूल पंजीकृत करता है और कोई CLI उपकमांड या वेब UI नहीं देता:

| टूल | उद्देश्य | मुख्य पैरामीटर |
| :--- | :--- | :--- |
| `sop_sync_check` | PFMEA और Control Plan संस्करणों के साथ SOP संरेखण का ऑडिट करता है | `file` या `material` (एक अनिवार्य); वैकल्पिक `rulesFile`, `only` |

## कॉन्फ़िगरेशन

`plugin.config` में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` और `timeoutMs` (डिफ़ॉल्ट `120000`) द्वारा नियम पथ, फ़िल्टर, स्किप नोट्स और टाइमआउट अनुकूलित करें।

पूर्ण विकल्प मैट्रिक्स और सभी 7 नियमों के लिए [Configuration & Rules Reference](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []`। सभी जांच स्थानीय रूप से मेमोरी में चलती हैं।
- **केवल यांत्रिक जांच**: सभी नियम `warn` तक सीमित हैं और गुणवत्ता इंजीनियरिंग समीक्षा का विकल्प नहीं हैं।
- **संस्करण टोकन नियम**: `SS-003` स्पष्ट उपसर्गों (`V`, `VER`, `REV`, `版本`, `版次`) की अपेक्षा करता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज मैनेजर**: `pnpm@11.7.0`

## एक्सटेंशन और उन्नत उपयोग

- **कस्टम कॉलम नाम मैप करें**: `rules/sop-sync-check.yaml` कॉपी करें, `SS-003` के `referenceField`/`actualVersionField`/`sameVersionField` या `SS-004` के `conditionField`/`requiredFields` बदलें और `rulesFile` में पथ दें।
- **प्री-रिलीज़ स्पॉट जांच**: केवल संस्करण सिंक और ऑपरेशन विशिष्टता के लिए `only: ["SS-003", "SS-005"]` पास करें।

## अक्सर पूछे जाने वाले प्रश्न

**`SS-003` को `V` या `REV` जैसे स्पष्ट उपसर्ग क्यों चाहिए?**  
दस्तावेज़ संख्याएं अक्सर अनुक्रम या वर्ष से समाप्त होती हैं; स्पष्ट उपसर्ग उन्हें संशोधन संख्या समझने से रोकता है।

**नमूना रन `skippedCount: 1` क्यों दिखाता है?**  
वैकल्पिक तुलना कॉलम अनुपस्थित होने पर प्लगइन नियम को चुपचाप छोड़ने के बजाय `skipped` में दर्ज करता है।

## पारिस्थितिकी तंत्र और अंतर-संचालन

`dsh-sop-sync-check` PerryLink परिवार का हिस्सा है और `dsh-fmea-table-check` व `dsh-ppap-check` के साथ काम करता है। [Plugin Family Catalog](docs/family.md) में 99 प्लगइनों की सूची देखें।

## विकास और लाइसेंस

संपूर्ण स्थानीय सत्यापन सुइट चलाएं:

```bash
pnpm run check
```

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
