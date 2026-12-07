// Real Thmanyah artwork for demos, exported from the TDS Master File in Figma:
// club crests from the page "Clubs", show posters, show wordmarks and
// competition marks from "Assets" and "Clubs". Third-party marks: internal use
// only (see references/thmanyah.md, Artwork). Keep ids stable: demos use them.

import clubAbha from './clubs/abha.svg'
import clubAcMilan from './clubs/ac-milan.svg'
import clubAlAhli from './clubs/al-ahli.svg'
import clubAlEttifaq from './clubs/al-ettifaq.svg'
import clubAlFateh from './clubs/al-fateh.svg'
import clubAlFayha from './clubs/al-fayha.svg'
import clubAlHazm from './clubs/al-hazm.svg'
import clubAlHilal from './clubs/al-hilal.svg'
import clubAlIttihad from './clubs/al-ittihad.svg'
import clubAlKhaleej from './clubs/al-khaleej.svg'
import clubAlKholood from './clubs/al-kholood.svg'
import clubAlNajma from './clubs/al-najma.svg'
import clubAlNassr from './clubs/al-nassr.svg'
import clubAlOkhdood from './clubs/al-okhdood.svg'
import clubAlOrobah from './clubs/al-orobah.svg'
import clubAlQadsiah from './clubs/al-qadsiah.svg'
import clubAlRaed from './clubs/al-raed.svg'
import clubAlRiyadh from './clubs/al-riyadh.svg'
import clubAlShabab from './clubs/al-shabab.svg'
import clubAlTaawoun from './clubs/al-taawoun.svg'
import clubAlTai from './clubs/al-tai.svg'
import clubAlWehda from './clubs/al-wehda.svg'
import clubAlula from './clubs/alula.svg'
import clubBologna from './clubs/bologna.svg'
import clubDamac from './clubs/damac.svg'
import clubDiriyah from './clubs/diriyah.svg'
import clubInter from './clubs/inter.svg'
import clubNapoli from './clubs/napoli.svg'
import clubNeom from './clubs/neom.svg'
import clubSaudiArabia from './clubs/saudi-arabia.svg'
import showFanjan from './shows/fanjan.webp'
import showArbah from './shows/arbah.webp'
import showJadi from './shows/jadi.webp'
import showThaQal from './shows/tha-qal.webp'
import showSawalifBusiness from './shows/sawalif-business.webp'
import showSoqrat from './shows/soqrat.webp'
import showAdam from './shows/adam.webp'
import showWainNakashat from './shows/wain-nakashat.webp'
import showMurtadda from './shows/murtadda.webp'
import showMurtaddaSquare from './shows/murtadda-square.webp'
import showMansheet from './shows/mansheet.webp'
import showRiojay from './shows/riojay.webp'
import showRiojaySquare from './shows/riojay-square.webp'
import showKharijAlTaghtiya from './shows/kharij-al-taghtiya.webp'
import showThmanyahAsila from './shows/thmanyah-asila.webp'
import showSiyaq from './shows/siyaq.webp'
import showTabkhEsterahat from './shows/tabkh-esterahat.webp'
import showBookOfSun from './shows/book-of-sun.webp'
import showMarkabFarasan from './shows/markab-farasan.webp'
import logoAdam from './show-logos/adam.webp'
import logoAlDawriAlMuwazi from './show-logos/al-dawri-al-muwazi.webp'
import logoAlNashraAlCinemaiya from './show-logos/al-nashra-al-cinemaiya.webp'
import logoAlSharika from './show-logos/al-sharika.webp'
import logoAlSouq from './show-logos/al-souq.webp'
import logoAlTujjar from './show-logos/al-tujjar.webp'
import logoArbah from './show-logos/arbah.webp'
import logoAsmar from './show-logos/asmar.webp'
import logoAswat from './show-logos/aswat.webp'
import logoEhtiyal from './show-logos/ehtiyal.webp'
import logoEmshiMaai from './show-logos/emshi-maai.webp'
import logoFanjan from './show-logos/fanjan.webp'
import logoFulan from './show-logos/fulan.webp'
import logoGenome from './show-logos/genome.webp'
import logoJadi from './show-logos/jadi.webp'
import logoJawab from './show-logos/jawab.webp'
import logoKharijAlTaghtiya from './show-logos/kharij-al-taghtiya.webp'
import logoMansheet from './show-logos/mansheet.webp'
import logoMurtadda from './show-logos/murtadda.webp'
import logoQabilLilNashr from './show-logos/qabil-lil-nashr.webp'
import logoRabitTashaabi from './show-logos/rabit-tashaabi.webp'
import logoRehlaMaaAnasIskandar from './show-logos/rehla-maa-anas-iskandar.webp'
import logoSawalifBusiness from './show-logos/sawalif-business.webp'
import logoSiyaq from './show-logos/siyaq.webp'
import logoSoqrat from './show-logos/soqrat.webp'
import logoTaqatuThaqafi from './show-logos/taqatu-thaqafi.webp'
import logoThaQal from './show-logos/tha-qal.webp'
import logoThmanyahAsila from './show-logos/thmanyah-asila.webp'
import logoWishKunnaNqoul from './show-logos/wish-kunna-nqoul.webp'
import leagueRoshnSaudiLeague from './leagues/roshn-saudi-league.svg'
import leagueRoshnSaudiLeagueWordmark from './leagues/roshn-saudi-league-wordmark.webp'
import leagueFirstDivision from './leagues/first-division.svg'
import leagueKingsCup from './leagues/kings-cup.svg'
import leagueSaudiSuperCup from './leagues/saudi-super-cup.svg'
import leagueItalianSuperCup from './leagues/italian-super-cup.svg'

export type Artwork = { id: string; nameAr: string; nameEn: string; src: string }
/** A club crest: transparent, square-ish. `league`: where the club plays (coarse). */
export type Club = Artwork & { league: 'saudi' | 'serie-a' | 'national' }
/** Show art. `src` is the poster: 4:5 for shows, 2:3 for films. `square` and `logo` where they exist. */
export type Show = Artwork & { kind: 'show' | 'film'; aspect: '4:5' | '2:3'; square?: string; logo?: string }
/** A show's title wordmark: white (some with a color accent) on transparent, for dark heroes. */
export type ShowLogo = Artwork
/** A competition mark: white on transparent. */
export type League = Artwork

export const CLUBS = [
  { id: 'abha', nameAr: 'أبها', nameEn: 'Abha', league: 'saudi', src: clubAbha },
  { id: 'ac-milan', nameAr: 'ميلان', nameEn: 'AC Milan', league: 'serie-a', src: clubAcMilan },
  { id: 'al-ahli', nameAr: 'الأهلي', nameEn: 'Al-Ahli', league: 'saudi', src: clubAlAhli },
  { id: 'al-ettifaq', nameAr: 'الاتفاق', nameEn: 'Al-Ettifaq', league: 'saudi', src: clubAlEttifaq },
  { id: 'al-fateh', nameAr: 'الفتح', nameEn: 'Al-Fateh', league: 'saudi', src: clubAlFateh },
  { id: 'al-fayha', nameAr: 'الفيحاء', nameEn: 'Al-Fayha', league: 'saudi', src: clubAlFayha },
  { id: 'al-hazm', nameAr: 'الحزم', nameEn: 'Al-Hazem', league: 'saudi', src: clubAlHazm },
  { id: 'al-hilal', nameAr: 'الهلال', nameEn: 'Al-Hilal', league: 'saudi', src: clubAlHilal },
  { id: 'al-ittihad', nameAr: 'الاتحاد', nameEn: 'Al-Ittihad', league: 'saudi', src: clubAlIttihad },
  { id: 'al-khaleej', nameAr: 'الخليج', nameEn: 'Al-Khaleej', league: 'saudi', src: clubAlKhaleej },
  { id: 'al-kholood', nameAr: 'الخلود', nameEn: 'Al-Kholood', league: 'saudi', src: clubAlKholood },
  { id: 'al-najma', nameAr: 'النجمة', nameEn: 'Al-Najma', league: 'saudi', src: clubAlNajma },
  { id: 'al-nassr', nameAr: 'النصر', nameEn: 'Al-Nassr', league: 'saudi', src: clubAlNassr },
  { id: 'al-okhdood', nameAr: 'الأخدود', nameEn: 'Al-Okhdood', league: 'saudi', src: clubAlOkhdood },
  { id: 'al-orobah', nameAr: 'العروبة', nameEn: 'Al-Orobah', league: 'saudi', src: clubAlOrobah },
  { id: 'al-qadsiah', nameAr: 'القادسية', nameEn: 'Al-Qadsiah', league: 'saudi', src: clubAlQadsiah },
  { id: 'al-raed', nameAr: 'الرائد', nameEn: 'Al-Raed', league: 'saudi', src: clubAlRaed },
  { id: 'al-riyadh', nameAr: 'الرياض', nameEn: 'Al-Riyadh', league: 'saudi', src: clubAlRiyadh },
  { id: 'al-shabab', nameAr: 'الشباب', nameEn: 'Al-Shabab', league: 'saudi', src: clubAlShabab },
  { id: 'al-taawoun', nameAr: 'التعاون', nameEn: 'Al-Taawoun', league: 'saudi', src: clubAlTaawoun },
  { id: 'al-tai', nameAr: 'الطائي', nameEn: 'Al-Tai', league: 'saudi', src: clubAlTai },
  { id: 'al-wehda', nameAr: 'الوحدة', nameEn: 'Al-Wehda', league: 'saudi', src: clubAlWehda },
  { id: 'alula', nameAr: 'العلا', nameEn: 'AlUla', league: 'saudi', src: clubAlula },
  { id: 'bologna', nameAr: 'بولونيا', nameEn: 'Bologna', league: 'serie-a', src: clubBologna },
  { id: 'damac', nameAr: 'ضمك', nameEn: 'Damac', league: 'saudi', src: clubDamac },
  { id: 'diriyah', nameAr: 'الدرعية', nameEn: 'Diriyah', league: 'saudi', src: clubDiriyah },
  { id: 'inter', nameAr: 'إنتر', nameEn: 'Inter', league: 'serie-a', src: clubInter },
  { id: 'napoli', nameAr: 'نابولي', nameEn: 'Napoli', league: 'serie-a', src: clubNapoli },
  { id: 'neom', nameAr: 'نيوم', nameEn: 'NEOM', league: 'saudi', src: clubNeom },
  { id: 'saudi-arabia', nameAr: 'المنتخب السعودي', nameEn: 'Saudi Arabia', league: 'national', src: clubSaudiArabia },
] as const satisfies readonly Club[]

export const SHOW_LOGOS = [
  { id: 'adam', nameAr: 'آدم', nameEn: 'Adam', src: logoAdam },
  { id: 'al-dawri-al-muwazi', nameAr: 'الدوري الموازي', nameEn: 'Al-Dawri Al-Muwazi', src: logoAlDawriAlMuwazi },
  { id: 'al-nashra-al-cinemaiya', nameAr: 'النشرة السينمائية', nameEn: 'Al-Nashra Al-Cinemaiya', src: logoAlNashraAlCinemaiya },
  { id: 'al-sharika', nameAr: 'الشركة', nameEn: 'Al-Sharika', src: logoAlSharika },
  { id: 'al-souq', nameAr: 'السوق', nameEn: 'Al-Souq', src: logoAlSouq },
  { id: 'al-tujjar', nameAr: 'التجار', nameEn: 'Al-Tujjar', src: logoAlTujjar },
  { id: 'arbah', nameAr: 'أرباح', nameEn: 'Arbah', src: logoArbah },
  { id: 'asmar', nameAr: 'أسمار', nameEn: 'Asmar', src: logoAsmar },
  { id: 'aswat', nameAr: 'أصوات', nameEn: 'Aswat', src: logoAswat },
  { id: 'ehtiyal', nameAr: 'احتيال', nameEn: 'Ehtiyal', src: logoEhtiyal },
  { id: 'emshi-maai', nameAr: 'امشِ معي', nameEn: 'Emshi Maai', src: logoEmshiMaai },
  { id: 'fanjan', nameAr: 'فنجان', nameEn: 'Fanjan', src: logoFanjan },
  { id: 'fulan', nameAr: 'فلان', nameEn: 'Fulan', src: logoFulan },
  { id: 'genome', nameAr: 'جينوم', nameEn: 'Genome', src: logoGenome },
  { id: 'jadi', nameAr: 'جادي', nameEn: 'Jadi', src: logoJadi },
  { id: 'jawab', nameAr: 'جواب', nameEn: 'Jawab', src: logoJawab },
  { id: 'kharij-al-taghtiya', nameAr: 'خارج التغطية', nameEn: 'Kharij Al-Taghtiya', src: logoKharijAlTaghtiya },
  { id: 'mansheet', nameAr: 'مانشيت', nameEn: 'Mansheet', src: logoMansheet },
  { id: 'murtadda', nameAr: 'مرتدة', nameEn: 'Murtadda', src: logoMurtadda },
  { id: 'qabil-lil-nashr', nameAr: 'قابل للنشر', nameEn: 'Qabil Lil-Nashr', src: logoQabilLilNashr },
  { id: 'rabit-tashaabi', nameAr: 'رابط تشعبي', nameEn: 'Rabit Tashaabi', src: logoRabitTashaabi },
  { id: 'rehla-maa-anas-iskandar', nameAr: 'رحلة مع أنس إسكندر', nameEn: 'Rehla Maa Anas Iskandar', src: logoRehlaMaaAnasIskandar },
  { id: 'sawalif-business', nameAr: 'سوالف بزنس', nameEn: 'Sawalif Business', src: logoSawalifBusiness },
  { id: 'siyaq', nameAr: 'سياق', nameEn: 'Siyaq', src: logoSiyaq },
  { id: 'soqrat', nameAr: 'سقراط', nameEn: 'Soqrat', src: logoSoqrat },
  { id: 'taqatu-thaqafi', nameAr: 'تقاطع ثقافي', nameEn: 'Taqatu Thaqafi', src: logoTaqatuThaqafi },
  { id: 'tha-qal', nameAr: 'ذا قال', nameEn: 'Tha Qal', src: logoThaQal },
  { id: 'thmanyah-asila', nameAr: 'ثمانية أسئلة', nameEn: 'Thmanyah Asila', src: logoThmanyahAsila },
  { id: 'wish-kunna-nqoul', nameAr: 'وش كنا نقول؟', nameEn: 'Wish Kunna Nqoul', src: logoWishKunnaNqoul },
] as const satisfies readonly ShowLogo[]

export const SHOWS = [
  { id: 'fanjan', nameAr: 'فنجان', nameEn: 'Fanjan', kind: 'show', aspect: '4:5', src: showFanjan, logo: logoFanjan },
  { id: 'arbah', nameAr: 'أرباح', nameEn: 'Arbah', kind: 'show', aspect: '4:5', src: showArbah, logo: logoArbah },
  { id: 'jadi', nameAr: 'جادي', nameEn: 'Jadi', kind: 'show', aspect: '4:5', src: showJadi, logo: logoJadi },
  { id: 'tha-qal', nameAr: 'ذا قال', nameEn: 'Tha Qal', kind: 'show', aspect: '4:5', src: showThaQal, logo: logoThaQal },
  { id: 'sawalif-business', nameAr: 'سوالف بزنس', nameEn: 'Sawalif Business', kind: 'show', aspect: '4:5', src: showSawalifBusiness, logo: logoSawalifBusiness },
  { id: 'soqrat', nameAr: 'سقراط', nameEn: 'Soqrat', kind: 'show', aspect: '4:5', src: showSoqrat, logo: logoSoqrat },
  { id: 'adam', nameAr: 'آدم', nameEn: 'Adam', kind: 'show', aspect: '4:5', src: showAdam, logo: logoAdam },
  { id: 'wain-nakashat', nameAr: 'وين نكشت', nameEn: 'Wain Nakashat', kind: 'show', aspect: '4:5', src: showWainNakashat },
  { id: 'murtadda', nameAr: 'مرتدة', nameEn: 'Murtadda', kind: 'show', aspect: '4:5', src: showMurtadda, square: showMurtaddaSquare, logo: logoMurtadda },
  { id: 'mansheet', nameAr: 'مانشيت', nameEn: 'Mansheet', kind: 'show', aspect: '4:5', src: showMansheet, logo: logoMansheet },
  { id: 'riojay', nameAr: 'ريوجاي', nameEn: 'RioJAY', kind: 'show', aspect: '4:5', src: showRiojay, square: showRiojaySquare },
  { id: 'kharij-al-taghtiya', nameAr: 'خارج التغطية', nameEn: 'Kharij Al-Taghtiya', kind: 'show', aspect: '4:5', src: showKharijAlTaghtiya, logo: logoKharijAlTaghtiya },
  { id: 'thmanyah-asila', nameAr: 'ثمانية أسئلة', nameEn: 'Thmanyah Asila', kind: 'show', aspect: '4:5', src: showThmanyahAsila, logo: logoThmanyahAsila },
  { id: 'siyaq', nameAr: 'سياق', nameEn: 'Siyaq', kind: 'show', aspect: '4:5', src: showSiyaq, logo: logoSiyaq },
  { id: 'tabkh-esterahat', nameAr: 'طبخ استراحات', nameEn: 'Tabkh Esterahat', kind: 'show', aspect: '4:5', src: showTabkhEsterahat },
  { id: 'book-of-sun', nameAr: 'كتاب الشمس', nameEn: 'The Book of Sun', kind: 'film', aspect: '2:3', src: showBookOfSun },
  { id: 'markab-farasan', nameAr: 'مركب فرسان', nameEn: 'Farasan Boat', kind: 'film', aspect: '2:3', src: showMarkabFarasan },
] as const satisfies readonly Show[]

export const LEAGUES = [
  { id: 'roshn-saudi-league', nameAr: 'دوري روشن السعودي', nameEn: 'Roshn Saudi League', src: leagueRoshnSaudiLeague },
  { id: 'roshn-saudi-league-wordmark', nameAr: 'دوري روشن السعودي', nameEn: 'Roshn Saudi League (wordmark)', src: leagueRoshnSaudiLeagueWordmark },
  { id: 'first-division', nameAr: 'دوري يلو للدرجة الأولى', nameEn: 'Yelo First Division League', src: leagueFirstDivision },
  { id: 'kings-cup', nameAr: 'كأس خادم الحرمين الشريفين', nameEn: 'King’s Cup', src: leagueKingsCup },
  { id: 'saudi-super-cup', nameAr: 'كأس السوبر السعودي', nameEn: 'Saudi Super Cup', src: leagueSaudiSuperCup },
  { id: 'italian-super-cup', nameAr: 'كأس السوبر الإيطالي', nameEn: 'Italian Super Cup', src: leagueItalianSuperCup },
] as const satisfies readonly League[]

export type ClubId = (typeof CLUBS)[number]['id']
export type ShowId = (typeof SHOWS)[number]['id']
export type ShowLogoId = (typeof SHOW_LOGOS)[number]['id']
export type LeagueId = (typeof LEAGUES)[number]['id']

const find = <T extends { id: string }>(list: readonly T[], id: string, what: string): T => {
  const hit = list.find((x) => x.id === id)
  if (!hit) throw new Error(`No ${what} artwork with id "${id}"`)
  return hit
}

/** The club with this id: `club('al-hilal').src`. */
export const club = (id: ClubId): Club => find<Club>(CLUBS, id, 'club')
/** The show with this id: `show('fanjan').src`. */
export const show = (id: ShowId): Show => find<Show>(SHOWS, id, 'show')
/** The show wordmark with this id: `showLogo('murtadda').src`. */
export const showLogo = (id: ShowLogoId): ShowLogo => find<ShowLogo>(SHOW_LOGOS, id, 'show logo')
/** The competition mark with this id: `league('roshn-saudi-league').src`. */
export const league = (id: LeagueId): League => find<League>(LEAGUES, id, 'league')
