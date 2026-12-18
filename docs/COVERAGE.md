# Coverage checklist: every place on both Timeline and Globe

Goal (Arthur, 15 Oct 2026): every ISO 3166-1 entry — ~195 sovereign states plus dependent territories, 249 rows — covered on **both** the Timeline and the Globe. See ROADMAP.md, Phase 5.

Built once from the ISO 3166-1 list (UN M49 regions) and the repo data on 15 Oct 2026. It's a plain hand-kept table: update a row in the same PR as the pack that changes it.

**Status meanings**

- **Timeline:** `done` = has its own sourced country timeline in `data/countries/` (a first pass; packs may still deepen it). `partial` = appears only inside topic views or another country. `none` = no country timeline yet.
- **Globe:** `done` = full history refined by a Phase 5 pack (shapes over time with certainty levels, dated cities, pinned events, timeline links). `partial` = only today's/1815–2025 nation borders (or drawn inside another state), plus whatever older empire overlays happen to cross it. `none` = not drawn as its own land at all (mostly tiny islands below Natural Earth's scale).
- **Pack / region:** where it gets done. Small territories batch with their region pack.

**Totals now (249 places):** Timeline done 61, partial 0, none 188. Globe done 50, partial 146, none 53.

Honest caveat: only Peru (Day 65: 17 polities from Caral to the Neo-Inca State, 19 cities, 17 pins, links both ways) Ghana (Day 66: 10 polities from Bono to the Fante coast and the northern kingdoms, 18 cities, 24 pins) Morocco (Day 68: 20 polities and enclave holders from the Mauri kings to the Alaouites, 20 cities, 54 pins) Kenya (Day 69: 11 Swahili town-states, Portuguese and Mazrui Mombasa and the Wanga Kingdom, 16 cities, 50 pins) Iraq (Day 70: 26 polities from Sumer's city-states to Mamluk Iraq, 19 cities, 73 pins) the Philippines (Day 71: 12 polities from Tondo and Butuan to the Moro sultanates, Spanish Philippines and Dagohoy's Bohol, 17 cities, 75 pins), which complete the pack 1 globe backfill, and Uzbekistan (Day 72, the first of pack 2: a new 18-item timeline and 8 polities from the Afrighids and Sogdians to the khanates of Bukhara, Khiva and Kokand, 9 cities, 57 pins; in review) and Kazakhstan (Day 73: a new 15-item timeline and 10 polities from the Wusun and Kangju to the Kazakh Khanate, the Nogai Horde and the Dzungars, 14 cities, 45 pins; in review) and Turkmenistan (Day 74: a new 15-item timeline and 4 polities — the Oxus civilisation, the Great Seljuks of Merv, the Sufids of Khwarazm and Safavid/Qajar Merv — plus Parthian Nisa, Safavid and Bukharan fixes, 7 new cities, 43 pins; in review) and Kyrgyzstan (Day 75: a new 15-item timeline and 3 polities — the Western Turkic Khaganate at Suyab, the Karluk yabghus and the Qara Khitai at Balasagun — plus the Karakhanids from c. 940, Kokand's Osh and Han China's Tarim trimmed off Issyk-Kul, 7 cities, 49 pins; in review) and Tajikistan (Day 76: a new 15-item timeline and 4 polities — the Hephthalites, the Yabghus of Tokharistan, Ustrushana and the Chagatai ulus under the Qara'unas amirs — plus the Sasanian ring trimmed off Tokharistan, 7 cities, 64 pins; in review) and Afghanistan (Day 77, the last of pack 2: a new 18-item timeline and 12 polities from the Kabul Shahis and Zunbils through the Ghaznavids, Ghurids, Mughal Kabul, Safavid Herat and the Hotaks to the Durrani Empire, plus Parthian, Sasanian, Abbasid, Safavid and Sikh rings trimmed off Afghanistan, Peshawar and Kashmir, 12 cities, 128 pins; in review) are Globe `done` so far. `done` means a first full pass, not the last word: Tiwanaku and the Bolivian / Chilean Andes wait for their own packs, Ghana's smaller states (Wassa, Nzema, the Ewe, Krobo) for the West Africa pass, and Morocco's lesser powers (al-Ayyashi, Tetouan's Naqsis, the Hintata, Ceuta's Azafids) and Algeria / Tunisia's own dynasties (Rustamids, Zirids, Hammadids, Hafsids, Zayyanids) for the Maghreb pass, and Kenya's smaller coast towns (Ungwana, Mnarani, Vumba Kuu), the Mijikenda, Kamba, Maasai and Kikuyu lands, and the Somali and Oromo north for the East Africa pass, and Iraq's client kingdoms (Characene, Hatra, Adiabene, the Lakhmids), Elam and the Iranian side of the Zagros for the Iran / Levant packs, and the Philippines' Cordillera, Sierra Madre, Palawan, Basilan and inland Mindanao peoples (left empty), Ma-i and the Visayan polities with no firm extent, and the post-1815 states (the Biak-na-Bato and Malolos republics, the US territory, the Japanese occupation and the Bangsamoro region, which are timeline items and pins, not shapes), and Uzbekistan's Chagatai Khanate (1220s–1370, not yet its own shape) and Kokand's Tian Shan reach, Kazakhstan's Golden Horde years (1260s–1420s, still the schematic Mongol Empire, then empty), the Kalmyks on the Emba (1630s–1771), the Bukey (Inner) Horde and West Kazakhstan oblast before 1815 (left to European Russia's schematic ring), and Turkmenistan's Parthian, Sasanian, caliphal and Ghaznavid years (still schematic empire rings, with gaps over Merv), Merv between Sanjar's death and the Khwarazmshahs, the Turkmen tribes between the empires (left to the peoples layer: there was no Turkmen state before 1881) and southern Bactria in the Oxus civilisation, and Kyrgyzstan's Chagatai years (1227–1347, still the schematic Mongol ring), the Kyrgyz tribes under the Dzungars and between the khanates (left to the peoples layer), Dayuan in Fergana, the Tang garrison at Suyab, and Kokand's northern Kyrgyz forts, which the 1815 nations table dates from 1815 instead of the 1820s, and Tajikistan's Pamirs (Gorno-Badakhshan has no piece, so Badakhshan, Shughnan and Wakhan are not drawn), the Hephthalite principalities between 560 and 625, south Tajikistan between the caliphs and the Samanids (751–899) and under the Ghaznavids, Seljuks and Ghurids (1000–1211), Panjakent's own kings inside Ustrushana's Sughd piece, and Hisar's independence from Bukhara (1711–1868), for later passes.

**All 53 Globe `none` rows are scheduled** (ROADMAP Phase 5, "Places with nothing drawn yet"). Each will get a high-res close-zoom outline, or a tappable labelled marker where a shape isn't practical, in its region pack. Antarctica gets research stations plus dated territorial claims and the 1959 Antarctic Treaty. Their Notes say `scheduled: outline or marker`.

| Place | ISO | Timeline | Globe | Pack / region | Notes |
|---|---|---|---|---|---|
| Australia | AU | done | done | Australia and New Zealand | Day 109 globe refinement: 2 pre-1815 polities on 10 Natural Earth pieces (New South Wales, Van Diemen's Land); British australia-east foothold dropped; 9 new cities, 15 pins |
| New Zealand | NZ | none | partial | Australia and New Zealand | modern borders 1815/1914–2025 |
| Anguilla | AI | none | none | Caribbean & Central America | scheduled: outline or marker |
| Antigua and Barbuda | AG | none | none | Caribbean & Central America | scheduled: outline or marker |
| Aruba | AW | none | none | Caribbean & Central America | scheduled: outline or marker |
| Bahamas | BS | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Barbados | BB | none | none | Caribbean & Central America | scheduled: outline or marker |
| Belize | BZ | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Bonaire, Sint Eustatius and Saba | BQ | none | none | Caribbean & Central America | scheduled: outline or marker |
| Cayman Islands | KY | none | none | Caribbean & Central America | scheduled: outline or marker |
| Costa Rica | CR | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Cuba | CU | done | done | Caribbean & Central America | modern borders 1815/1914–2025 |
| Curaçao | CW | none | none | Caribbean & Central America | scheduled: outline or marker |
| Dominica | DM | none | none | Caribbean & Central America | scheduled: outline or marker |
| Dominican Republic | DO | done | done | Caribbean & Central America | modern borders 1815/1914–2025 |
| El Salvador | SV | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Grenada | GD | none | none | Caribbean & Central America | scheduled: outline or marker |
| Guadeloupe | GP | none | none | Caribbean & Central America | scheduled: outline or marker |
| Guatemala | GT | done | done | Caribbean & Central America | modern borders 1815/1914–2025 |
| Haiti | HT | done | done | Caribbean & Central America | modern borders 1815/1914–2025 |
| Honduras | HN | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Jamaica | JM | done | done | Caribbean & Central America | modern borders 1815/1914–2025 |
| Martinique | MQ | none | none | Caribbean & Central America | scheduled: outline or marker |
| Mexico | MX | done | done | Caribbean & Central America | modern borders 1815/1914–2025 |
| Montserrat | MS | none | none | Caribbean & Central America | scheduled: outline or marker |
| Nicaragua | NI | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Panama | PA | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Puerto Rico | PR | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Saint Barthélemy | BL | none | none | Caribbean & Central America | scheduled: outline or marker |
| Saint Kitts and Nevis | KN | none | none | Caribbean & Central America | scheduled: outline or marker |
| Saint Lucia | LC | none | none | Caribbean & Central America | scheduled: outline or marker |
| Saint Martin (French part) | MF | none | none | Caribbean & Central America | scheduled: outline or marker |
| Saint Vincent and the Grenadines | VC | none | none | Caribbean & Central America | scheduled: outline or marker |
| Sint Maarten (Dutch part) | SX | none | none | Caribbean & Central America | scheduled: outline or marker |
| Trinidad and Tobago | TT | none | partial | Caribbean & Central America | modern borders 1815/1914–2025 |
| Turks and Caicos Islands | TC | none | none | Caribbean & Central America | scheduled: outline or marker |
| Virgin Islands (British) | VG | none | none | Caribbean & Central America | scheduled: outline or marker |
| Virgin Islands (U.S.) | VI | none | none | Caribbean & Central America | scheduled: outline or marker |
| Armenia | AM | none | partial | Caucasus | modern borders 1815/1914–2025 |
| Azerbaijan | AZ | none | partial | Caucasus | modern borders 1815/1914–2025 |
| Georgia | GE | none | partial | Caucasus | modern borders 1815/1914–2025 |
| Angola | AO | done | done | Central Africa | modern borders 1815/1914–2025 |
| Cameroon | CM | done | done | Central Africa | Day 85: Mandara, Bamum, Nso and Duala (1500–1815 / 1394–1815), Kanem–Bornu trimmed off the Mandara Mountains, 11 cities, 46 pins, new 18-item timeline |
| Central African Republic | CF | none | partial | Central Africa | modern borders 1815/1914–2025 |
| Chad | TD | done | done | Central Africa | Day 86: Kanem–Bornu redrawn (800–1815), Bagirmi and Wadai, Mandara trim kept, 9 cities, 49 pins, new 18-item timeline |
| Congo | CG | none | partial | Central Africa | modern borders 1815/1914–2025 |
| Congo, Democratic Republic of the | CD | done | done | Central Africa | modern borders 1815/1914–2025 |
| Equatorial Guinea | GQ | none | partial | Central Africa | modern borders 1815/1914–2025 |
| Gabon | GA | none | partial | Central Africa | modern borders 1815/1914–2025 |
| Sao Tome and Principe | ST | none | partial | Central Africa | modern borders 1815/1914–2025 |
| Afghanistan | AF | done | done | Pack 2 Central Asia | Day 77: Kabul Shahis, Zunbils, Saffarids, Ghaznavids, Ghurids, Kartids, Mughal Kabul, Safavid Herat and Kandahar, Hotaks, Abdalis of Herat, Durrani Empire (665–1815), Parthian, Sasanian, Abbasid, Safavid and Sikh rings trimmed, 12 cities, 128 pins, new 18-item timeline |
| Tajikistan | TJ | done | done | Pack 2 Central Asia | Day 76: Hephthalite Empire (466–559), Yabghus of Tokharistan (625–750), Ustrushana (630–818), the Chagatai ulus under the Qara'unas amirs (1346–1369), Sasanian ring trimmed off Tokharistan, 7 cities, 64 pins, new 15-item timeline |
| British Indian Ocean Territory | IO | none | none | Eastern Africa | scheduled: outline or marker |
| Burundi | BI | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Comoros | KM | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Djibouti | DJ | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Eritrea | ER | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Ethiopia | ET | done | done | Eastern Africa | Day 110 globe refinement: 4 pre-1815 polities on 14 Natural Earth pieces (Aksum, Zagwe, Adal, Ethiopian Empire); Day 58 rings replaced by id; 5 new cities, 14 pins |
| Madagascar | MG | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Malawi | MW | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Mauritius | MU | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Mayotte | YT | none | none | Eastern Africa | scheduled: outline or marker |
| Mozambique | MZ | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Rwanda | RW | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Réunion | RE | none | none | Eastern Africa | scheduled: outline or marker |
| Seychelles | SC | none | none | Eastern Africa | scheduled: outline or marker |
| Somalia | SO | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| South Sudan | SS | none | partial | Eastern Africa | modern borders 2011–2025 |
| Tanzania, United Republic of | TZ | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Uganda | UG | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Zambia | ZM | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| Zimbabwe | ZW | none | partial | Eastern Africa | modern borders 1815/1914–2025 |
| China | CN | done | done | Eastern Asia | Day 98: Warring States (Jin, Zhao, Wei, Han, Qi, Yan, Chu, Yue, Shu–Ba, Qin, 475–221 BCE), Three Kingdoms (Cao Wei, Shu Han, Eastern Wu, 220–280), Western and Eastern Jin, the Sixteen Kingdoms (Cheng-Han, Han-Zhao, Later Zhao, Former Yan, Former Qin, Later Qin, Later Yan, Northern Yan), Northern Wei, the Southern dynasties, Eastern Wei–Northern Qi, Western Wei–Northern Zhou, Western Liang, Sui (581–618), Five Dynasties and Ten Kingdoms (907–979), Liao (916–1125), Western Xia (1038–1227), Jin (1115–1234), Dali (937–1253), Yuan China and the Red Turban states (1351–1368), Later Jin (1616–1644), Southern Ming (1644–1662), Wu Sangui’s Zhou (1673–1681), Tungning (1661–1683); Zhou/Han/Tang/Song/Mongol/Qing rings redrawn or held, Göktürk/Dai Viet/Lan Xang/Toungoo rings trimmed (Goryeo/Joseon redrawn by the Day 99 South Korea pack), 24 cities, 52 pins, timeline 12 → 26 items; modern borders 1815/1914–2025 |
| Hong Kong | HK | none | partial | Eastern Asia | modern borders 1815/1914–2025 |
| Japan | JP | done | done | Eastern Asia | Day 100: Wa and Yamatai (57–266), Yamato (266–710), Emishi and Hayato frontiers, Nara and Heian (710–1185), the Northern Fujiwara (1087–1189), Kamakura and Muromachi (1185–1573), the Sengoku daimyo (Imagawa, Go-Hōjō, Takeda, Uesugi, Kaga Ikkō-ikki, Mōri, Ōtomo, Shimazu, Chōsokabe, Ieyasu’s domain), Oda and Toyotomi (1559–1603), Tokugawa (1603–1813), Ezo (Ainu) and Matsumae, Hokuzan, Nanzan and the Ryukyu Kingdom (1314–1813); 29 cities, 119 pins, timeline 8 → 33 items; modern borders 1815/1914–2025 |
| Korea, Democratic People's Republic of | KP | none | partial | Eastern Asia | modern borders 1815/1914–2025 |
| Korea, Republic of | KR | done | done | Eastern Asia | Day 99: Gojoseon and Wiman Joseon (c. 400–108 BCE), Lelang and Daifang (108 BCE–313), Goguryeo (37 BCE–668), Baekje (18 BCE–660), Silla and Unified Silla (57 BCE–935), Gaya (42–562), Balhae (698–926), Later Baekje (892–936), Taebong (901–918), Goryeo (918–1392), Joseon (1392–1813); Tang/Mongol/Qing rings trimmed or held off Balhae and the peninsula, 14 cities, 70 pins, timeline 7 → 24 items; modern borders 1815/1914–2025 |
| Macao | MO | none | partial | Eastern Asia | modern borders 1815/1914–2025 |
| Mongolia | MN | none | partial | Eastern Asia | modern borders 1815/1914–2025 |
| Belarus | BY | none | partial | Eastern Europe | modern borders 1815/1914–2025 |
| Czechia | CZ | none | partial | Eastern Europe | modern borders 1815/1914–2025 |
| Hungary | HU | none | partial | Eastern Europe | modern borders 1815/1914–2025 |
| Poland | PL | done | done | Eastern Europe | Day 112 globe refinement: 16 pre-1815 polities on 34 Natural Earth voivodeship pieces (Piast Poland and the Crown, Prussian tribes, Pomerania, Pomerelia, Silesian duchies, Masovia, Red Ruthenia, Lithuania, Teutonic Order, Brandenburg, Swedish Pomerania, Ducal and Royal Prussia, Galicia, Duchy of Warsaw, Białystok Oblast); Holy Roman Empire and Viking-age rings notched; 20 new cities, 24 pins |
| Russian Federation | RU | done | done | Eastern Europe | Day 113 globe refinement: 19 pre-1815 polities on 79 Natural Earth federal-subject pieces (Rus’ principalities, Novgorod and Pskov, Vladimir-Suzdal, Tver, Ryazan, Lithuanian and Polish-Lithuanian Smolensk/Bryansk, Volga Bulgaria, Cumans, Golden Horde, Kazan, Astrakhan, Nogai Kuban, Kalmyks, Sibir, Moscow → Tsardom → Russian Empire to 1813, Swedish Ingria, Teutonic/Prussian Königsberg); older schematic rings over Russia notched or dropped; 24 new cities, 26 pins |
| Slovakia | SK | none | partial | Eastern Europe | modern borders 1815/1914–2025 |
| Ukraine | UA | none | partial | Eastern Europe | modern borders 1815/1914–2025 |
| Algeria | DZ | none | partial | Northern Africa | modern borders 1815/1914–2025 |
| Egypt | EG | done | done | Northern Africa | Day 106 globe refinement: 11 pre-1815 polities on 18 Natural Earth pieces (Hyksos to Muhammad Ali), Ancient Egypt redrawn; older Roman, Byzantine, Sasanian, Abbasid, Kush and Ottoman rings notched/dropped off Egypt; 12 new cities, 30 pins |
| Libya | LY | none | partial | Northern Africa | modern borders 1815/1914–2025 |
| Sudan | SD | none | partial | Northern Africa | modern borders 1815/1914–2025 |
| Tunisia | TN | none | partial | Northern Africa | modern borders 1815/1914–2025 |
| Western Sahara | EH | none | partial | Northern Africa | modern borders (disputed, grey) |
| Bermuda | BM | none | none | Northern America | scheduled: outline or marker |
| Canada | CA | done | done | Northern America | Day 107 globe refinement: 5 pre-1815 polities on 22 Natural Earth pieces (Wendat Confederacy, New France, British North America, Rupert's Land, North West Company); older rough British, French and colonial Canada rings dropped, Thirteen Colonies, British Atlantic and Haudenosaunee rings notched; 19 new cities, 30 pins |
| Greenland | GL | none | partial | Northern America | modern borders 1815/1914–2025 |
| Saint Pierre and Miquelon | PM | none | none | Northern America | scheduled: outline or marker |
| United States of America | US | done | done | Northern America | Day 108 globe refinement: 6 pre-1815 polities on 55 Natural Earth pieces (New Netherland, Thirteen Colonies, United States to 1813, colonial Louisiana, Florida, Spanish Borderlands); older Thirteen Colonies / British Atlantic rings dropped, Cherokee / Muscogee / Comanche / Powhatan notched; 18 new cities, 29 pins |
| Denmark | DK | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Estonia | EE | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Faroe Islands | FO | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Finland | FI | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Guernsey | GG | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Iceland | IS | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Ireland | IE | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Isle of Man | IM | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Jersey | JE | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Latvia | LV | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Lithuania | LT | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Norway | NO | none | partial | Northern Europe | modern borders 1815/1914–2025 |
| Svalbard and Jan Mayen | SJ | none | none | Northern Europe | scheduled: outline or marker |
| Sweden | SE | done | done | Northern Europe | Day 114 globe refinement: 9 pre-1815 polities on 24 Natural Earth county pieces (Svear Realm, Götar Lands, Gutnish Commonwealth, Jämtland Commonwealth, Sápmi Northern Siidas, Danish Skåneland, Denmark Skåneland & Gotland, Norway Bohuslän & Jämtland, Kingdom of Sweden → Kalmar Union → Vasa → Swedish Empire to 1813); Viking-age Scandinavia ring notched with holds; 21 new cities, 24 pins |
| United Kingdom of Great Britain and Northern Ireland | GB | done | partial | Northern Europe | modern borders 1815/1914–2025 |
| Åland Islands | AX | none | none | Northern Europe | scheduled: outline or marker |
| American Samoa | AS | none | none | Pacific islands | scheduled: outline or marker |
| Christmas Island | CX | none | none | Pacific islands | scheduled: outline or marker |
| Cocos (Keeling) Islands | CC | none | none | Pacific islands | scheduled: outline or marker |
| Cook Islands | CK | none | none | Pacific islands | scheduled: outline or marker |
| Fiji | FJ | none | partial | Pacific islands | modern borders 1815/1914–2025 |
| French Polynesia | PF | none | partial | Pacific islands | modern borders 1815/1914–2025 |
| Guam | GU | none | none | Pacific islands | scheduled: outline or marker |
| Heard Island and McDonald Islands | HM | none | none | Pacific islands | scheduled: outline or marker |
| Kiribati | KI | none | none | Pacific islands | scheduled: outline or marker |
| Marshall Islands | MH | none | none | Pacific islands | scheduled: outline or marker |
| Micronesia, Federated States of | FM | none | none | Pacific islands | scheduled: outline or marker |
| Nauru | NR | none | none | Pacific islands | scheduled: outline or marker |
| New Caledonia | NC | none | partial | Pacific islands | modern borders 1815/1914–2025 |
| Niue | NU | none | none | Pacific islands | scheduled: outline or marker |
| Norfolk Island | NF | none | none | Pacific islands | scheduled: outline or marker |
| Northern Mariana Islands | MP | none | none | Pacific islands | scheduled: outline or marker |
| Palau | PW | none | none | Pacific islands | scheduled: outline or marker |
| Papua New Guinea | PG | none | partial | Pacific islands | modern borders 1815/1914–2025 |
| Pitcairn | PN | none | none | Pacific islands | scheduled: outline or marker |
| Samoa | WS | none | partial | Pacific islands | modern borders 1815/1914–2025 |
| Solomon Islands | SB | none | partial | Pacific islands | modern borders 1815/1914–2025 |
| Tokelau | TK | none | none | Pacific islands | scheduled: outline or marker |
| Tonga | TO | none | partial | Pacific islands | modern borders 1815/1914–2025 |
| Tuvalu | TV | none | none | Pacific islands | scheduled: outline or marker |
| United States Minor Outlying Islands | UM | none | none | Pacific islands | scheduled: outline or marker |
| Vanuatu | VU | none | partial | Pacific islands | modern borders 1815/1914–2025 |
| Wallis and Futuna | WF | none | none | Pacific islands | scheduled: outline or marker |
| Ghana | GH | done | done | Pack 1 globe backfill | Day 66: Bono, Denkyira, Akwamu, Akyem, Great Accra, Fante, Dagbon, Mamprugu, Gonja, Asante redrawn to the coast (1350–1815), 18 cities, 24 pins, +3 timeline items |
| Iraq | IQ | done | done | Pack 1 globe backfill | Day 70: Sumerian city-states, Akkad, Ur III, Isin, Larsa, Eshnunna, Mari, Assyria, Mitanni, Babylonia, the Sealand, Neo-Babylon, Hamdanids, Buyids, Uqaylids, Seljuks, Mosul atabegs, restored Abbasids, Ilkhanate, Jalayirids, Qara / Aq Qoyunlu, Safavid Iraq and Baghdad, Ottoman / Mamluk Iraq, Afrasiyab Basra (−2900–1815), 19 cities, 73 pins, +6 timeline items |
| Kazakhstan | KZ | done | done | Pack 2 Central Asia | Day 73: Wusun, Kangju, Turgesh, Oghuz Yabgu, Kimeks and Kipchaks, Moghulistan, Abu'l-Khayr's Uzbek Khanate, Nogai Horde, Kazakh Khanate and its three jüz, Dzungar Khanate (−130–1815), Kokand's Syr Darya towns, 14 cities, 45 pins, new 15-item timeline |
| Kenya | KE | done | done | Pack 1 globe backfill | Day 69: Shanga, Manda, Gedi, Mombasa (Mvita), Malindi, Lamu, Pate, Siyu and Faza, Portuguese Mombasa (Fort Jesus), Omani and Mazrui Mombasa, the Wanga Kingdom (760–1815), 16 cities, 50 pins, +4 timeline items |
| Kyrgyzstan | KG | done | done | Pack 2 Central Asia | Day 75: Western Turkic Khaganate (Suyab), Karluk Yabghu, Qara Khitai (Balasagun) (631–1218), Karakhanids from c. 940, Kokand's Osh 1709–1815, Han Tarim trimmed off Issyk-Kul, 7 cities, 49 pins, new 15-item timeline |
| Morocco | MA | done | done | Pack 1 globe backfill | Day 68: Mauretania, Roman Tingitana, Barghawata, Idrisids, Nekor, Sijilmasa, Maghrawa / Banu Ifran, Almoravids, Almohads, Marinids, Wattasids, Saadians, Tazerwalt, Dila, Salé, Alaouites and the Portuguese / Spanish / English enclaves (−206–1815), 20 cities, 54 pins, +4 timeline items |
| Peru | PE | done | done | Pack 1 globe backfill | Day 65: Norte Chico → Neo-Inca State keyframes, 19 cities, 17 pins, Inca / Spanish / Andean shapes redrawn to the coast |
| Philippines | PH | done | done | Pack 1 globe backfill | Day 71: Tondo, Maynila, Namayan, Caboloan (Pangasinan), Butuan, Cebu, Sulu, Maguindanao, Buayan, the Lanao sultanates, Spanish Philippines (1565–1815, with Zamboanga, Jolo and Caraga coming and going), Dagohoy's Bohol (900–1815), 17 cities, 75 pins, +6 timeline items |
| Turkmenistan | TM | done | done | Pack 2 Central Asia | Day 74: Oxus civilisation (BMAC), Great Seljuks (Khurasan), Sufids of Khwarazm, Safavid / Qajar Merv (−2400–1789), Parthia redrawn to Nisa, Safavid trimmed off Merv, Bukhara's Merv 1785–89, 7 cities, 43 pins, new 15-item timeline |
| Uzbekistan | UZ | done | done | Pack 2 Central Asia | Day 72: Sogdian city-states, Afrighid / Ma'munid Khwarazm, Samanids, Karakhanids, Khwarezmian Empire (redrawn), Timurids (redrawn), Khanates of Bukhara, Khiva and Kokand (305–1815), 9 cities, 57 pins, new 18-item timeline |
| Antarctica | AQ | none | none | Polar & remote (batch) | scheduled: stations + dated claims (1959 Treaty) |
| Bouvet Island | BV | none | none | Polar & remote (batch) | scheduled: outline or marker |
| French Southern Territories | TF | none | partial | Polar & remote (batch) | modern borders 1815/1914–2025 |
| South Georgia and the South Sandwich Islands | GS | none | partial | Polar & remote (batch) | modern borders 1815/1914–2025 |
| Taiwan, Province of China | TW | none | partial | Polar & remote (batch) | modern borders 1815/1914–2025 |
| Argentina | AR | done | partial | South America | modern borders 1815/1914–2025 |
| Bolivia, Plurinational State of | BO | none | partial | South America | modern borders 1815/1914–2025 |
| Brazil | BR | done | partial | South America | modern borders 1815/1914–2025 |
| Chile | CL | none | partial | South America | modern borders 1815/1914–2025 |
| Colombia | CO | none | partial | South America | modern borders 1815/1914–2025 |
| Ecuador | EC | none | partial | South America | modern borders 1815/1914–2025 |
| Falkland Islands (Malvinas) | FK | none | partial | South America | modern borders 1815/1914–2025 |
| French Guiana | GF | none | partial | South America | modern borders 1815/1914–2025 (drawn as part of france) |
| Guyana | GY | none | partial | South America | modern borders 1815/1914–2025 |
| Paraguay | PY | none | partial | South America | modern borders 1815/1914–2025 |
| Suriname | SR | none | partial | South America | modern borders 1815/1914–2025 |
| Uruguay | UY | none | partial | South America | modern borders 1815/1914–2025 |
| Venezuela, Bolivarian Republic of | VE | none | partial | South America | modern borders 1815/1914–2025 |
| Bangladesh | BD | done | done | South Asia | Day 94: Gauda (Shashanka, c. 600–626), Samatata (Khadga and Deva kings, c. 625–701), Pala Empire (c. 750–1162), Kaivarta Varendra (c. 1077–1084), Chandras (c. 905–1046), Varmans (c. 1082–1149), Senas (c. 1127–1246), Deva dynasty (c. 1220–1286), Lakhnauti (c. 1206–1324), Bengal Sultanate (1342–1538), Afghan Bengal (1540–1576), Baro-Bhuiyans (1578–1611), Bengal Subah (1578–1717), Nawabs of Bengal (1717–1764), Mrauk U (1430–1784), Koch kingdom (c. 1515–1774), Tripura (1490–1813), Delhi/Mughal/Tibetan/Ava/Toungoo/Konbaung rings trimmed, British India held to the 1765 diwani, 24 cities, 72 pins, new timeline 27 items; modern borders 1815/1914–2025 |
| Bhutan | BT | none | partial | South Asia | modern borders 1815/1914–2025 |
| India | IN | done | done | South Asia | Day 97: Satavahanas (c. 100 BCE–220), Pallavas (c. 275–897), Pandyas (c. 590–910), Chalukyas of Badami (543–753), Harsha (606–647), Gurjara-Pratiharas (c. 730–1036), Rashtrakutas (753–973), Kalyani Chalukyas (973–1189), Hoysalas (c. 1026–1343), Kakatiyas (c. 1163–1323), Yadavas (c. 1187–1317), Gahadavalas (c. 1089–1194), Chahamanas (c. 1150–1192), Eastern Gangas (1078–1434), Gajapatis (1434–1568), Vijayanagara (1336–1646), Bahmani Sultanate (1347–1490), Ahmadnagar (1490–1636), Bijapur (1490–1686), Golconda (1518–1687), Gujarat (1407–1573), Malwa (1401–1561) and Jaunpur (1394–1479) sultanates, Kashmir (Karkota to Lohara, c. 625–1339; Sultanate 1339–1586), Ahom kingdom (1228–1813), Chola/Delhi/Mughal/Maratha/Portuguese/Mongol rings trimmed, 27 cities, 108 pins, timeline 9 → 29 items; modern borders 1815/1914–2025 |
| Iran, Islamic Republic of | IR | done | done | South Asia | Day 104: Elam (c. 2700–550 BCE), Mannaea (850–617 BCE), Media (678–551 BCE), Anshan (640–551 BCE), the Dabuyids (651–759), Tahirids (821–873), Alids of Tabaristan (864–928), Sajids (889–928), Ziyarids (930–1089), Buyids (934–1061), Sallarids (941–978), Rawwadids (979–1070), Kakuyids (1008–1140), Kerman Seljuks (1048–1186), Eldiguzids (1136–1224), Salghurids (1148–1282), Qutlugh-Khanids (1222–1305), the Ilkhanate (1256–1335), Chobanids, Injuids, Muzaffarids and Sarbadars (1336–1392), the Afsharids (1736–1795), Zands (1751–1793) and Qajars (1779–1813); the Sasanian, Umayyad, Abbasid, Timurid and Safavid Iran rings (late Safavids to 1735) redrawn from provinces, and Iranian regions added to the Saffarids, Seljuks, Seljuks of Iraq, Jalayirids and the Qara and Aq Qoyunlu; the Mongol Empire’s schematic Persia dropped; 34 new cities, 54 pins, timeline 8 → 43 items; modern borders 1815/1914–2025 |
| Maldives | MV | none | partial | South Asia | modern borders 1815/1914–2025 |
| Nepal | NP | done | done | South Asia | Day 96: Licchavi Nepal (c. 400–879), Thakuri Nepal (879–1200), Malla Nepal (c. 1200–1768), Karnatas of Mithila (Simraungadh, 1097–1324), Khasa Malla kingdom (c. 1140–1380), Baise Rajya (c. 1390–1789), Chaubisi Rajya (c. 1400–1806), Sens of Makwanpur and Vijayapur (c. 1553–1774), Gorkha (1559–1815, with Kumaon 1791 and Garhwal 1804), the Maurya, Kushan, Gupta, Tibetan, Delhi, Mughal, Maratha and British rings trimmed off Nepal, 18 cities, 72 pins, new timeline 23 items; modern borders 1815/1914–2025 |
| Pakistan | PK | done | done | South Asia | Day 93: Indus Valley Civilisation (2600–1700 BCE), Kingdom of Sindh (c. 489–712), Caliphal Sind (713–854), Habbarid Emirate (c. 854–1026), Emirate of Multan (c. 855–1010), Soomras (c. 1030–1351), Qabacha (1206–1228), Delhi Sultanate’s Indus provinces (1228–1395), Sammas (c. 1351–1520), Langah Sultanate (1445–1526), Arghun and Tarkhan Sindh (1518–1591), Mughal and Sur Lahore and Multan (1526–1752), Kalhoras (1701–1783), Talpurs (1783–1813), Sikh misls (1765–1799), Khanate of Kalat (c. 1666–1813), Kabul Shahis’ Punjab redrawn off Multan, Delhi/Mughal/Maratha/Mongol rings trimmed, 18 cities, 71 pins, timeline 7 → 32 items; modern borders 1815/1914–2025 |
| Sri Lanka | LK | done | done | South Asia | Day 95: Anuradhapura (377 BCE–1017), Chola Lanka (c. 993–1070), Polonnaruwa (1055–1212), Kalinga Magha (1215–1255), Dambadeniya (1220–1341), Gampola (1341–1412), Kotte (1412–1597), Jaffna (c. 1279–1450, 1467–1619), Sitawaka (1521–1594), Kandy (1469–1815), Portuguese Ceylon (1597–1658), Dutch Ceylon (1640–1796), British Ceylon (1796–1815), the Chola Empire’s sri-lanka-north box dropped and tamil-core trimmed, 16 cities, 71 pins, new timeline 24 items; modern borders 1815/1914–2025 |
| Brunei Darussalam | BN | none | partial | South-eastern Asia | modern borders 1815/1914–2025 |
| Cambodia | KH | none | partial | South-eastern Asia | modern borders 1815/1914–2025 |
| Indonesia | ID | done | done | South-eastern Asia | Day 103: Kutai (c. 400–550, low certainty), Tarumanagara (400–669), Kalingga (640–750), Medang (732–1016), Sunda (670–1578), Bali under the Warmadewas (914–1342), Srivijaya and Malayu (683–1341), Pagaruyung (1347–1813), Kahuripan/Kediri (1019–1221), Janggala (1046–1131), Singhasari (1222–1291), Majapahit (1293–1526), Samudera Pasai (1267–1521), Aceh (1500–1813), Demak (1476–1550), Cirebon (1479–1813), Banten (1528–1813), Pajang (1568–1586), Surabaya (1551–1623), Mataram (1587–1756), Surakarta and Yogyakarta (1757–1813), Blambangan (1480–1766), Gelgel and the Bali kingdoms (1480–1813), Banjar (1526–1813), Kutai Kartanegara (1300–1813), Gowa–Tallo (1510–1813), Bone (1500–1813), Ternate (1551–1813) and Tidore (1521–1813) on Halmahera, and the VOC (1619–1813, British Java from 1811), with the old Srivijaya (Sumatran regions), Medang, Majapahit, Mataram and Aceh rings replaced; the Dutch Republic’s Java box dropped and the Brunei and Sulu rings trimmed off the pack; 31 new cities, 53 pins, timeline 9 → 39 items; modern borders 1815/1914–2025 |
| Lao People's Democratic Republic | LA | none | partial | South-eastern Asia | modern borders 1815/1914–2025 |
| Malaysia | MY | none | partial | South-eastern Asia | modern borders 1815/1914–2025 |
| Myanmar | MM | none | partial | South-eastern Asia | modern borders 1815/1914–2025 |
| Singapore | SG | none | partial | South-eastern Asia | modern borders 1815/1914–2025 |
| Thailand | TH | done | done | South-eastern Asia | Day 102: Langkasuka (c. 200–1398, low certainty), Dvaravati (c. 550–1000), Lavo (650–1000), Haripunchai (750–1291), Tambralinga/Nakhon Si Thammarat (1026–1467), Angkor’s western provinces (900–1431), Lavo and Suphannabhumi (1240–1350), Sukhothai (1238–1437), Lan Na (1292–1813, Burmese vassal 1558, Siamese vassal 1775), Ayutthaya (1351–1766, Toungoo vassal 1569–1583), Patani (1400–1785), the regimes of Fang and Nakhon (1767–1770), Thonburi (1767–1781) and Rattanakosin (1782–1813), with the old Sukhothai, Ayutthaya and Lan Na rings replaced; Khmer/Chenla/Funan/Srivijaya/Lan Xang/Burmese rings trimmed or held off the pack; 28 new cities, 44 pins, timeline 8 → 30 items; modern borders 1815/1914–2025 |
| Timor-Leste | TL | none | partial | South-eastern Asia | modern borders 1815/1914–2025 |
| Viet Nam | VN | done | done | South-eastern Asia | Day 101: Văn Lang and Âu Lạc (c. 700–179 BCE, low certainty), Nanyue (204–111 BCE), Han Jiaozhi, the Trưng sisters (40–43), Jiaozhou, Early Lý Vạn Xuân (544–602), Sui–Tang Annan, Ngô (939–965), Đinh and Early Lê (968–1009), Đại Việt under the Lý, Trần and Hồ (1010–1407), the Ming province (1407–1427), the Later Lê (1428–1527), the Mạc (1527–1677), Lê–Trịnh Đàng Ngoài and the Nguyễn lords’ Đàng Trong (1600–1777), Hà Tiên (1708–1775), the Tây Sơn (1771–1802), the Nguyễn dynasty (1788–1813) and Champa redrawn (192–1813, Lâm Ấp to Thuận Thành); Han/Tang/Nanzhao/Mongol/Ming/Qing/Lan Xang rings trimmed or held off the pack; 19 new cities (Hanoi, Huế, Saigon renamed by era), 49 pins, timeline 7 → 31 items; modern borders 1815/1914–2025 |
| Albania | AL | done | done | Southeast Europe | Day 91: Illyrian kingdom of Agron, Teuta and Gentius (250–169 BCE), Principality of Arbanon (1190–1256), Angevin Kingdom of Albania (1272–1294) and Duchy of Durazzo (1304–1368), Venetian Albania (1392–1501), League of Lezhë (1444–1478), pashaliks of Scutari (1757–) and Yanina (1787–) to 1813, Roman Illyricum held to Pydna, Ottoman ring cut back, 14 cities, 54 pins, new 20-item timeline |
| Bosnia and Herzegovina | BA | none | partial | Southeast Europe | modern borders 1815/1914–2025 |
| Bulgaria | BG | done | done | Southeast Europe | Day 88: First Bulgarian Empire (681–1018), Second Bulgarian Empire (1185–1393), Tsardom of Vidin (1356–1396), Byzantine 800 rectangle cut back 680–1019, 11 cities, 61 pins, new 19-item timeline |
| Croatia | HR | done | done | Southeast Europe | Day 90: Duchy and Kingdom of Croatia (879–1101), Croatia and Slavonia under Hungary and the Habsburgs with the Military Frontier (1102–1813), Republic of Ragusa (1358–1808), Venetian Dalmatia (1409–1797), Illyrian Provinces (1809–1813), Venice’s schematic Dalmatia dropped, Ottoman ring cut back, 15 cities, 55 pins, new 20-item timeline |
| Greece | GR | done | done | Southeast Europe | Day 92 refinement (the ancient Greek world is Day 56): Kingdom of Thessalonica (1204–1224), Despotate of Epirus (1205–1337), Principality of Achaea (1205–1432), Duchy of Athens (1205–1458), Venetian Negroponte and the Morea ports (1207–1540), Byzantine Morea (1262–1460), County Palatine of Cephalonia (1195–1479), Knights of Rhodes (1310–1522), Duchy of the Archipelago (1207–1566), Venetian Crete (1211–1669), Venetian Ionian Islands (1363–1797), Venetian Morea (1685–1715), Septinsular Republic (1800–1807), Ottoman ring cut back 1453–1813, 15 cities, 54 pins, timeline 7 → 36 items; modern borders 1815/1914–2025 |
| Moldova, Republic of | MD | none | partial | Southeast Europe | modern borders 1815/1914–2025 |
| Montenegro | ME | none | partial | Southeast Europe | modern borders 1815/1914–2025 |
| North Macedonia | MK | none | partial | Southeast Europe | modern borders 1815/1914–2025 |
| Romania | RO | done | done | Southeast Europe | Day 89: Dacian Kingdom (c. 82 BCE–106), Despotate of Dobruja (1356–1388), Wallachia (1310–1813), Moldavia (1359–1813), Principality of Transylvania (1570–1711), Roman and Ottoman rings held and cut back, 16 cities, 71 pins, new 19-item timeline |
| Serbia | RS | done | done | Southeast Europe | Day 87: medieval Serbia (1166–1459), Habsburg Kingdom 1718–1739, Revolutionary Serbia 1804–1813, Ottoman 1683 ring holed 1718–1739, 13 cities, 47 pins, new 18-item timeline |
| Slovenia | SI | none | partial | Southeast Europe | modern borders 1815/1914–2025 |
| Botswana | BW | none | partial | Southern Africa | modern borders 1815/1914–2025 |
| Eswatini | SZ | none | partial | Southern Africa | modern borders 1815/1914–2025 |
| Lesotho | LS | none | partial | Southern Africa | modern borders 1815/1914–2025 |
| Namibia | NA | none | partial | Southern Africa | modern borders 1815/1914–2025 |
| South Africa | ZA | done | partial | Southern Africa | modern borders 1815/1914–2025 |
| Andorra | AD | none | partial | Southern Europe | modern borders 1815/1914–2025 |
| Gibraltar | GI | none | none | Southern Europe | scheduled: outline or marker |
| Holy See | VA | none | none | Southern Europe | scheduled: outline or marker |
| Italy | IT | done | partial | Southern Europe | modern borders 1815/1914–2025 |
| Malta | MT | none | partial | Southern Europe | modern borders 1815/1914–2025 |
| Portugal | PT | done | partial | Southern Europe | modern borders 1815/1914–2025 |
| San Marino | SM | none | partial | Southern Europe | modern borders 1815/1914–2025 |
| Spain | ES | done | partial | Southern Europe | modern borders 1815/1914–2025 |
| Benin | BJ | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Burkina Faso | BF | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Cabo Verde | CV | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Côte d'Ivoire | CI | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Gambia | GM | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Guinea | GN | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Guinea-Bissau | GW | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Liberia | LR | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Mali | ML | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Mauritania | MR | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Niger | NE | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Nigeria | NG | done | done | Western Africa | Day 111 globe refinement: 11 pre-1815 polities on 30 Natural Earth pieces (Hausa states, Kebbi, Sokoto, Benin, Oyo, Ife, Nri, Nupe, Igala, Kwararafa, Aro); Day 58 rings replaced by id; 9 new cities, 16 pins |
| Saint Helena, Ascension and Tristan da Cunha | SH | none | none | Western Africa | scheduled: outline or marker |
| Senegal | SN | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Sierra Leone | SL | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Togo | TG | none | partial | Western Africa | modern borders 1815/1914–2025 |
| Bahrain | BH | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Cyprus | CY | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Israel | IL | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Jordan | JO | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Kuwait | KW | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Lebanon | LB | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Oman | OM | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Palestine, State of | PS | none | partial | Western Asia | modern borders (disputed, grey) |
| Qatar | QA | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Saudi Arabia | SA | done | partial | Western Asia | modern borders 1815/1914–2025 |
| Syrian Arab Republic | SY | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Türkiye | TR | done | done | Western Asia | Day 105: Urartu (−860 to −600), Phrygia (−800 to −681), the Danishmends (1071–1175), the Sultanate of Rum (1077–1299), the Empire of Trebizond (1204–1460), Armenian Cilicia (1080–1370), the Karamanids (1250–1486), the west Anatolian beyliks (1300–1388), the Candar beylik (1292–1460) and the early Ottoman beylik (1299–1452); Hittite and Lydian Anatolia redrawn from provinces; the Mongol, Ottoman, Assyrian and Greek coastal rings notched off the pack's pieces while its polities last; 15 new cities, 22 pins, timeline 6 → 24 items; modern borders 1815/1914–2025 |
| United Arab Emirates | AE | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Yemen | YE | none | partial | Western Asia | modern borders 1815/1914–2025 |
| Austria | AT | none | partial | Western Europe | modern borders 1815/1914–2025 |
| Belgium | BE | none | partial | Western Europe | modern borders 1815/1914–2025 |
| France | FR | done | partial | Western Europe | modern borders 1815/1914–2025 |
| Germany | DE | done | partial | Western Europe | modern borders 1815/1914–2025 |
| Liechtenstein | LI | none | partial | Western Europe | modern borders 1815/1914–2025 |
| Luxembourg | LU | none | partial | Western Europe | modern borders 1815/1914–2025 |
| Monaco | MC | none | partial | Western Europe | modern borders 1815/1914–2025 |
| Netherlands, Kingdom of the | NL | done | partial | Western Europe | modern borders 1815/1914–2025 |
| Switzerland | CH | none | partial | Western Europe | modern borders 1815/1914–2025 |
