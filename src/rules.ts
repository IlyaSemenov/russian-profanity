// Each rule matches a whole normalized word: a root with the prefixes listed for it and the endings it allows.
// Prefixes are listed explicitly, so that `заебал`, `уёбок`, and `спиздить` match while the same letters inside ordinary words, such as `требует`, `веб`, and `себя`, do not.
// A root whose letters also start ordinary words allows only the endings of its profane forms, such as `сука` but not `сукно`.
// contributing/decisions/detection/whole-word-rules.md weighs whole-word rules against dictionaries, substring matching, and the reading of obfuscated spellings.
const rules: readonly RegExp[] = [
  // Only the stems `бляд` and `блят` take endings and prefixes, so that `бляха` and `бляшка` do not match.
  /^(?:бля|(?:вы|по)?бля[дт]\p{Script=Cyrillic}*)$/u,
  // `хули` and `нах`, the abbreviation of `нахуй`, match only as whole words, because of `хулиган` and `находка`.
  /^(?:(?:а|в|вы|до|за|на|не|ни|о|от|пере|по|при|рас|с|у)?ху[йеёяию]\p{Script=Cyrillic}*|хули|нах)$/u,
  // The stem alternates between `пизд` and `пизж` in forms such as `пизжу` and `спизженный`.
  /^(?:в|вы|до|за|на|о|от|пере|по|под|при|про|рас|с|у)?п[иеё]з[дж]\p{Script=Cyrillic}*$/u,
  // `с` is missing because of `себя`: the prefix takes the hard sign before the root, as in `съебал`.
  // The letters after the root are those its forms continue with, and a consonant other than `т` needs more letters after it, so that the abbreviations `ЕБРР`, `ЕБС`, and `ЕБН` do not match.
  /^(?:вы|до|за|на|об|пере|по|при|про|у|взъ|въ|изъ|невъ|объ|отъ|подъ|разъ|съ)?[её]б(?:[аеёиотуыь]\p{Script=Cyrillic}*|[клнсцщ]\p{Script=Cyrillic}+)?$/u,
  /^[её]пта?$/u,
  /^(?:долбо|мозго)[её]б\p{Script=Cyrillic}*$/u,
  /^пид[оа]?р\p{Script=Cyrillic}*$/u,
  // `педик` allows only its case endings, because of `педикюр`.
  /^(?:педик(?:|а|у|е|ом|и|ов|ам|ами|ах)|педрил\p{Script=Cyrillic}*)$/u,
  /^(?:муда[кцч]|мудил|мудозвон)\p{Script=Cyrillic}*$/u,
  /^залуп\p{Script=Cyrillic}*$/u,
  // Endings exclude `сукно`, `суконный`, `сук`, and `сучковатый`.
  /^сук(?:а|и|у|е|ой|ою|ам|ами|ах|ин\p{Script=Cyrillic}*)$/u,
  /^суч(?:к(?:а|и|у|е|ой|ою|ам|ами|ах)|ек|ар\p{Script=Cyrillic}*|он\p{Script=Cyrillic}*)$/u,
  // Endings exclude `мандат`, `мандарин`, and `манду`, the Korean dumplings, and `манде`, the West African languages.
  /^манд(?:а|ы|ой|ою|ам|ами|ах|авош\p{Script=Cyrillic}*|ятин\p{Script=Cyrillic}*)$/u,
  // Endings exclude `херес`, `Херсон`, `херувим`, `Хернинг`, `Хераклес`, and `Захер`, the cake.
  /^(?:(?:до|на|не|ни)?хер(?:|а|у|ом|ам|ами|ах|ь|ью|ов\p{Script=Cyrillic}*|н(?:я|и|ю|е|ёй|ей|ёю|ею))|(?:о|по)хер\p{Script=Cyrillic}*|(?:за|от)?хер(?:ач\p{Script=Cyrillic}*|ак|акн\p{Script=Cyrillic}*))$/u,
  /^(?:дерьм|говн|жоп|шлюх|шалав)\p{Script=Cyrillic}*$/u,
  // The adjective `говёный` takes only adjective endings, because of `говеть` and `говение`, to fast.
  /^гов[её]н(?:ый|ая|ое|ые|ого|ой|ому|ую|ым|ом|ых|ыми)$/u,
  /^г[ао]ндон\p{Script=Cyrillic}*$/u,
]

/** Checks whether a word that `normalizeWord` returned is profane. */
export function isProfaneWord(normalizedWord: string): boolean {
  return rules.some(rule => rule.test(normalizedWord))
}
