# dsh-codemod

**DeepSeek Harness के लिए प्लगइन-लेखक अपग्रेड स्किल और शून्य-निर्भरता सीम स्कैनर—एक कॉरिडोर इंडेक्स जो `0.1.x` से `0.2.x` माइग्रेशन सीम को रूट करता है।**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> टूलचेन एकीकरण सूचना: इस CLI को एकीकृत डेवलपर CLI `dsh-dev` में शामिल कर दिया गया है (नए वर्कफ़्लो के लिए `npx dsh-dev codemod` को प्राथमिकता दें); यह पैकेज पिछड़ी संगतता के लिए उपलब्ध रहता है।

![dsh-codemod real terminal output of pnpm test](docs/assets/dsh-codemod-hero-en-dark.png)

*वास्तविक कैप्चर: `dsh-codemod` कॉरिडोर स्कैनर और स्किल कार्ड्स को सत्यापित करते हुए `pnpm test` का टर्मिनल आउटपुट।*

## परिचय

`dsh-codemod` (पूर्व में `dsh-plugin-upgrade`) एक बंडल एजेंट स्किल (`plugin-upgrade`) और शून्य-निर्भरता CLI स्कैनर (`dsh-codemod` / `dsh-plugin-upgrade-scan`) प्रदान करता है जो लक्षित प्लगइन के घोषित DSH पीयर बैंड का पता लगाकर उसे तीन बंद, साक्ष्य-आधारित माइग्रेशन कॉरिडोर में से एक पर रूट करता है: `legAB` (`0.1.3-alpha.1` → `0.1.5-rc.1`, 20 सीम), `legC` (`0.1.5-rc.2` → `0.1.6-alpha.2`, 5 सीम), और `legD` (`0.1.6-alpha.2` / `0.1.7` → `0.2.x`, 5 स्कैन किए गए सीम और सलाहकार नोट्स)।

## त्वरित शुरुआत

1. `dsh-codemod` को DSH प्रोफ़ाइल बंडल स्किल के रूप में इंस्टॉल करें (या सीधे `npx` से CLI चलाएँ):

```sh
dsh plugin --profile web add dsh-codemod
```

2. माउंट की गई पंक्ति सत्यापित करें:

```sh
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: dsh-plugin-upgrade'
```

3. टर्मिनल से प्लगइन रिपॉजिटरी स्कैन करें:

```sh
npx dsh-codemod --repo ../my-plugin
```

## मुख्य क्षमताएँ

- **स्व-रूटिंग कॉरिडोर इंडेक्स (`lib/route.mjs`)**: असंबद्ध कैटलॉग मिलाए बिना लक्षित रिपॉजिटरी के `engines.dsh` और `@deepseek-ai/dsh*` पीयर रेंज पढ़ता है (या `--span legAB|legC|legD` स्वीकार करता है)।
- **मूक-विफलता पहचान**: उन टूटनों को पकड़ता है जो `typecheck` और यूनिट टेस्ट पास कर जाती हैं—पुरानी टाइप पंक्तियाँ (`M1`), अनुपस्थित V3 `assistant/message.stream` (`S3`), हटाया गया `conversation` क्लाइंट स्लॉट (`C1`), क्रमिक `agent/created` लिसनर (`E1`), और एसिंक `apply()` पंजीकरण क्रम (`E2`)।
- **दोहरी डिलीवरी (स्किल + शून्य-निर्भरता CLI)**: सिस्टम-प्रॉम्प्ट भार बढ़ाए बिना `plugin-upgrade` एजेंट स्किल माउंट करता है और किसी भी `error`-गंभीरता हिट पर `1` एग्जिट कोड देने वाला CI-अनुकूल CLI प्रदान करता है।

## यह कैसे काम करता है

![dsh-codemod workflow diagram](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` बंद कॉरिडोर (`legAB`, `legC`, या `legD`) चुनने के लिए `package.json` और `tsconfig*.json` की जाँच करता है, उस कॉरिडोर की सटीक सीम सूची के लिए स्रोत फ़ाइलें स्कैन करता है, और संबंधित माइग्रेशन कार्ड व रोलबैक चरणों के साथ `file:line` हिट रिपोर्ट करता है।

## कमांड, टूल्स और UI

| प्रविष्टि | प्रकार | विवरण |
| :--- | :--- | :--- |
| `plugin-upgrade` | एजेंट स्किल | मांग पर लोड होने वाली कॉरिडोर रूटिंग तालिका, कठोर नियम और सुधार-व-सत्यापन लूप |
| `dsh-codemod` | CLI बाइनरी | शून्य-निर्भरता सीम स्कैनर (`--repo`, `--span`, `--json`, `--seams`, `--quiet`) |
| `dsh-plugin-upgrade-scan` | लेगेसी CLI उपनाम | उसी स्कैनर एंट्रीपॉइंट की ओर संकेत करने वाला पिछड़ा-संगत उपनाम |

## कॉन्फ़िगरेशन

पूर्ण प्रोफ़ाइल पैच विकल्प और CLI फ़्लैग [docs/configuration.md](docs/configuration.md) में दस्तावेज़ित हैं।

| कुंजी | डिफ़ॉल्ट | विवरण |
| :--- | :--- | :--- |
| `enabled` | `true` | पैकेज की गई `plugin-upgrade` स्किल पंजीकृत करें |
| `skillName` | `plugin-upgrade` | स्किल कैटलॉग में पंजीकृत करने के लिए `skillsRoot` के तहत उपनिर्देशिका |
| `skillsRoot` | `./skills` | `<skillName>/SKILL.md` रखने वाली रूट निर्देशिका |
| `userInvocable` | `true` | मॉडल आह्वान के अलावा प्रत्यक्ष मानवीय आह्वान की अनुमति दें |

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पठन फ़ाइल सिस्टम स्कैन**: घोषित अनुमति `filesystem:read`; लक्षित रिपॉजिटरी को स्वतः कभी नहीं बदलता और कोई नेटवर्क अनुरोध नहीं करता।
- **बंद कॉरिडोर दायरा**: `legAB`, `legC`, और `legD` (`D1`–`D5` स्कैन; शेष 0.2 परिवर्तन सलाहकार रूप में) को कवर करता है। साफ़ स्कैन आवश्यक है पर पर्याप्त नहीं—अंतिम स्वीकृति के लिए वास्तविक होस्ट स्मोक टेस्ट आवश्यक है।
- **आधिकारिक प्रमाणन नहीं**: [dsh-standards](https://github.com/PerryLink/dsh-standards) के अनुरूप सामुदायिक टूल; सेवानिवृत्त `dsh-plugin-upgrade` को उसी प्रोफ़ाइल में `dsh-codemod` के साथ कभी न लगाएँ।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · शून्य रनटाइम निर्भरताएँ · अंतिम सत्यापन `dsh-v0.4.0-rc.1` पर (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **3,043** (2026-11-01 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## एक्सटेंशन और उन्नत उपयोग

- `npx dsh-codemod --repo . --json scan-report.json --quiet` के साथ मशीन-पठनीय CI आर्टिफ़ैक्ट बनाएँ।
- अपने आंतरिक माइग्रेशन कार्ड्स के साथ लोडर पुनः उपयोग करने के लिए प्रोफ़ाइल पैच में `skillsRoot` को कस्टम निर्देशिका पर इंगित करें।

## FAQ

- **CLI कौन-से एग्जिट कोड लौटाता है?** बिना error-गंभीरता हिट के `0`, किसी error-गंभीरता सीम मिलान पर `1`, और उपयोग या स्कैन त्रुटि पर `2`।
- **क्या यह मेरे DSH होस्ट इंस्टॉलेशन को अपग्रेड करता है?** नहीं; यह *प्लगइन स्रोत कोड* के अपग्रेड को स्कैन और मार्गदर्शित करता है।
- **मुझे `dsh-plugin-upgrade` भी इंस्टॉल क्यों नहीं रखना चाहिए?** दोनों `plugin-upgrade` स्किल नाम पंजीकृत करते हैं, जिससे टकराव होता है; `dsh-codemod` इसका स्थान लेता है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-codemod` PerryLink DSH प्लगइन परिवार का हिस्सा है और एंड-टू-एंड प्लगइन अपग्रेड के लिए `dsh-clinic` और `dsh-test-drive` के साथ जुड़ता है। पूरे 99-प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
npm run verify
```

लाइसेंस: [Apache-2.0](LICENSE)।

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->
