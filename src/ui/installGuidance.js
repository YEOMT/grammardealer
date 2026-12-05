/** Browser guidance is display-only. A QR scan is an entry route, not a browser. */
export const INSTALL_GUIDES = [
  {id:'ios-safari',label:'iPhone · iPad Safari',icon:'↑',steps:['공유 메뉴를 엽니다.','홈 화면에 추가를 선택합니다.','웹 앱으로 열기가 보이면 켠 뒤 추가합니다.','홈 화면의 Syntax Atlas를 실행합니다.'],note:'공유 버튼 위치는 Safari의 주소창 설정에 따라 다릅니다.'},
  {id:'ios-chrome',label:'iPhone · iPad Chrome',icon:'↑',steps:['주소창의 공유 버튼을 누릅니다.','홈 화면에 추가를 선택합니다.','추가한 뒤 홈 화면의 Syntax Atlas를 실행합니다.'],note:'홈 화면에 추가가 없는 버전은 Safari에서 같은 주소를 여세요.'},
  {id:'android-chrome',label:'Android Chrome',icon:'⋮',steps:['Chrome 메뉴 ⋮를 엽니다.','앱 설치 또는 홈 화면 추가를 선택합니다.','설치를 확인합니다.','홈 화면의 Syntax Atlas를 실행합니다.'],note:'버전에 따라 설치 및 바로가기 만들기 메뉴에 있습니다.'},
  {id:'samsung',label:'삼성 인터넷',icon:'☰',steps:['브라우저 메뉴 ☰를 엽니다.','페이지 추가 → 홈 화면 또는 앱 설치를 선택합니다.','추가를 확인하고 홈 화면 아이콘을 실행합니다.'],note:'메뉴 이름과 설치 지원 여부는 브라우저 버전에 따라 다릅니다.'},
  {id:'desktop',label:'PC Chrome · Edge',icon:'⊕',steps:['주소창의 설치 아이콘 또는 브라우저 메뉴를 엽니다.','앱 설치를 선택하고 확인합니다.','추가된 Syntax Atlas 앱을 실행합니다.'],note:'Chrome은 전송·저장·공유, Edge는 앱 메뉴에서도 설치할 수 있습니다.'},
  {id:'inapp',label:'카카오톡 · 인앱 브라우저',icon:'↗',steps:['아래 게임 주소를 복사합니다.','Safari 또는 Chrome을 직접 엽니다.','주소를 붙여 넣어 접속합니다.','해당 브라우저의 설치 방법을 따릅니다.'],note:'앱의 더보기·공유 메뉴에 다른 브라우저로 열기가 있다면 이용할 수 있습니다.'},
  {id:'other',label:'기타 브라우저',icon:'⊕',steps:['브라우저 메뉴에서 앱 설치 또는 홈 화면 추가를 찾습니다.','없다면 게임 주소를 복사합니다.','Safari 또는 Chrome에서 주소를 열어 설치합니다.'],note:'설치하지 않고 이 화면에서 계속 플레이할 수 있습니다.'}
];

export function detectInstallBrowser(nav={}) {
  const ua=nav.userAgent??'';
  if(/KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\/|; wv\)/i.test(ua))return 'inapp';
  const ios=/iPhone|iPad|iPod/i.test(ua)||/Macintosh|MacIntel/i.test(ua+' '+(nav.platform??''))&&Number(nav.maxTouchPoints)>1;
  if(ios)return /CriOS/i.test(ua)?'ios-chrome':/Safari/i.test(ua)?'ios-safari':'other';
  if(/SamsungBrowser/i.test(ua))return 'samsung';
  if(/Android/i.test(ua))return /Chrome|Chromium/i.test(ua)?'android-chrome':'other';
  return /Chrome|Chromium|Edg\//i.test(ua)?'desktop':'other';
}

/** A browser's fullscreen media query is not evidence of installation. */
export function appInstallState(win, confirmed=false) {
  const standalone=!!(win.navigator?.standalone||win.matchMedia?.('(display-mode: standalone)').matches);
  return {standalone,installed:standalone||confirmed};
}
