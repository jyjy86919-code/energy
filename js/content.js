// 화면에 나오는 문구와 선택지. 교사가 문구를 고칠 때는 이 파일만 고치면 된다.
window.CONTENT = {
  title: '에너지 마을 만들기',
  modelNote: '학습을 위해 단순하게 만든 모형입니다.',

  experiments: [
    { id: 1, name: '자원 탐사와 자원의 유한함' },
    { id: 2, name: '발전 방식 비교' },
    { id: 3, name: '에너지 효율 비교' },
    { id: 4, name: '마을 자원 관리' }
  ],

  question: '햇빛, 바람, 물의 조건이 달라지면 만들어지는 전기의 양은 어떻게 될까?',

  // 예상하기: 실험에서 바꿔 볼 조건마다 한 줄씩
  predictions: [
    { id: 'sun', method: 'solar', text: '햇빛이 더 강해지면' },
    { id: 'wind', method: 'wind', text: '바람이 더 세지면' },
    { id: 'amount', method: 'water', text: '물의 양이 더 많아지면' },
    { id: 'height', method: 'water', text: '물의 높이 차가 더 커지면' }
  ],
  predictionOptions: [
    { id: 'more', text: '많아진다' },
    { id: 'same', text: '그대로다' },
    { id: 'less', text: '줄어든다' }
  ],

  methods: {
    solar: {
      name: '태양광',
      conds: [
        { id: 'time', name: '시간', options: ['밤', '낮'] },
        { id: 'sun', name: '햇빛 세기', options: ['약함', '보통', '강함'] }
      ],
      zero: '밤에는 햇빛이 없어서 전기를 만들지 못했어요.'
    },
    wind: {
      name: '풍력',
      conds: [{ id: 'wind', name: '바람 세기', options: ['없음', '약함', '보통', '셈'] }],
      zero: '바람이 없어서 날개가 돌지 않았어요.'
    },
    water: {
      name: '수력',
      conds: [
        { id: 'amount', name: '물의 양', options: ['적음', '보통', '많음'] },
        { id: 'height', name: '높이 차', options: ['작음', '보통', '큼'] }
      ],
      zero: ''
    }
  },

  compareNote: '전기 칸은 같은 발전 방식 안에서 조건을 비교할 때만 써요. 실제 발전량은 발전소의 크기에 따라서도 달라져요.',

  // 설명하기에서 근거로 쓰는 마을의 조건. 어느 방식을 골라도 근거를 댈 수 있게 구성했다.
  village: [
    '낮에 햇빛이 강한 날이 많지만, 비가 오는 날도 있어요.',
    '언덕에는 밤낮으로 바람이 보통 세기로 불어요.',
    '산에서 내려오는 물은 높이 차가 크지만, 물의 양은 적어요.'
  ],
  choices: [
    { id: 'solar', text: '태양광' },
    { id: 'wind', text: '풍력' },
    { id: 'water', text: '수력' },
    { id: 'mix', text: '여러 방식을 함께' }
  ],
  starters: ['실험에서 ', '왜냐하면 ', '우리 마을은 ', '하지만 '],
  minExplain: 15,

  // ---------- 실험 ①, ③, ④ ----------
  // predictions의 short는 결과 카드에 쓰는 짧은 문구이다.
  labs: {
    1: {
      question: '우리가 쓰는 자원을 지금처럼 계속 쓰면 어떻게 될까?',
      labTitle: '자원을 찾고, 쓰는 양을 바꾸며 남은 양을 비교해 보세요',
      predictions: [
        { id: 'oil', tag: '석유', text: '석유를 계속 쓰면, 남은 석유의 양은', short: '남은 석유의 양은', options: [{ id: 'less', text: '줄어든다' }, { id: 'same', text: '그대로다' }, { id: 'more', text: '늘어난다' }] },
        { id: 'fast', tag: '석유', text: '석유를 한 번에 더 많이 쓰면, 바닥나는 때는', short: '더 쓰면 바닥나는 때는', options: [{ id: 'fast', text: '빨라진다' }, { id: 'same', text: '그대로다' }, { id: 'slow', text: '늦어진다' }] },
        { id: 'wood', tag: '나무', text: '나무를 자라는 속도보다 빨리 베면, 남은 나무의 양은', short: '빨리 벤 나무의 양은', options: [{ id: 'less', text: '줄어든다' }, { id: 'same', text: '그대로다' }, { id: 'more', text: '늘어난다' }] },
        { id: 'sun', tag: '햇빛', text: '햇빛을 계속 쓰면, 앞으로 쓸 수 있는 햇빛은', short: '앞으로 쓸 햇빛은', options: [{ id: 'less', text: '줄어든다' }, { id: 'same', text: '그대로다' }, { id: 'more', text: '늘어난다' }] }
      ],
      // 활동 1. 물건마다 쓰이는 자원(use)과 틀렸을 때의 힌트
      items: [
        { id: 'car', name: '자동차', use: 'oil', ask: '자동차에 넣는 기름은 무엇으로 만들까요?', hint: '주유소에서 넣는 기름은 땅속에서 캐낸 검은 액체로 만들어요.', fact: '자동차에 넣는 휘발유와 경유는 석유로 만들어요.' },
        { id: 'stove', name: '가스레인지', use: 'gas', ask: '가스레인지의 불은 어떤 자원으로 켤까요?', hint: '가스레인지를 켜면 액체가 나오나요, 기체가 나오나요?', fact: '집으로 들어오는 도시가스는 주로 천연가스예요.' },
        { id: 'pot', name: '철 냄비', use: 'iron', ask: '철 냄비의 재료는 어떤 자원에서 얻을까요?', hint: '철은 땅에서 캐낸 돌에서 얻어요.', fact: '철광석에서 철을 얻어 냄비, 못, 자동차를 만들어요.' },
        { id: 'note', name: '공책', use: 'wood', ask: '공책의 종이는 어떤 자원으로 만들까요?', hint: '종이의 재료는 숲에서 얻어요.', fact: '공책의 종이는 나무로 만들어요.' },
        { id: 'tap', name: '수도꼭지', use: 'water', ask: '수도꼭지를 틀면 어떤 자원을 쓰게 될까요?', hint: '강이나 호수에서 얻어 깨끗하게 만든 거예요.', fact: '수돗물은 강이나 호수의 물을 깨끗하게 만든 거예요.' },
        { id: 'panel', name: '태양 전지판', use: 'sun', ask: '태양 전지판은 어떤 자원으로 전기를 만들까요?', hint: '태양 전지판은 밤에는 전기를 만들지 못해요. 낮과 밤은 무엇이 다른가요?', fact: '태양 전지판은 햇빛으로 전기를 만들어요.' }
      ],
      choicesOf: ['oil', 'gas', 'iron', 'wood', 'water', 'sun'],
      names: { oil: '석유', coal: '석탄', gas: '천연가스', iron: '철광석', wood: '나무', sun: '햇빛', wind: '바람', water: '물' },
      // 활동 2. 자원의 종류(model.js의 kind)
      resources: [
        { id: 'oil', kind: 'finite' }, { id: 'coal', kind: 'finite' }, { id: 'gas', kind: 'finite' }, { id: 'iron', kind: 'finite' },
        { id: 'wood', kind: 'grow' }, { id: 'sun', kind: 'flow' }, { id: 'wind', kind: 'flow' }
      ],
      uses: ['적게', '보통', '많이'],
      kindNote: {
        finite: '만들어지는 데 매우 오랜 시간이 걸려서, 이 실험에서는 다시 채워지지 않아요.',
        grow: '나무는 한 번 쓸 때마다 조금씩 다시 자라요.',
        flow: '써도 줄지 않아요. 하지만 때에 따라 이용할 수 있는 양이 달라요.'
      },
      notebookTitle: '자원 수첩',
      notebook: [
        '석유와 석탄은 만들어지는 데 매우 오랜 시간이 걸려요. 그래서 다시 생기는 양보다 쓰는 양이 훨씬 많아요.',
        '나무는 다시 자라지만, 자라는 데 시간이 걸려요.',
        '햇빛과 바람은 써도 줄지 않지만, 때에 따라 이용할 수 있는 양이 달라요.'
      ],
      writeAsk: '자원이 유한하다는 것은 무슨 뜻인가요? 실험 결과를 근거로 써 보세요.',
      cardAsk: '자원이 유한하다는 것은',
      starters: ['자원이 유한하다는 것은 ', '실험에서 ', '왜냐하면 ', '그래서 우리는 '],
      cardNote: '막대는 5번 쓰고 남은 양이에요.',
      finish: '자원 창고와 재활용 센터 짓기'
    },

    3: {
      question: '같은 일을 할 때 에너지를 덜 쓰려면 어떻게 해야 할까?',
      labTitle: '한 가지만 다르게 하고 에너지를 비교해 보세요',
      predictions: [
        { id: 'bulb', tag: '전구', text: '밝기가 같을 때, 전기를 더 적게 쓰는 전구는', short: '전기를 적게 쓰는 것은', options: [{ id: 'old', text: '백열전구' }, { id: 'led', text: 'LED 전구' }, { id: 'same', text: '똑같다' }] },
        { id: 'heat', tag: '전구', text: '밝기가 같을 때, 열이 더 많이 나오는 전구는', short: '열이 많이 나오는 것은', options: [{ id: 'old', text: '백열전구' }, { id: 'led', text: 'LED 전구' }, { id: 'same', text: '똑같다' }] },
        { id: 'house', tag: '단열', text: '바깥이 추울 때, 온도가 더 천천히 내려가는 집은', short: '천천히 식는 집은', options: [{ id: 'no', text: '단열 안 함' }, { id: 'ins', text: '단열함' }, { id: 'same', text: '똑같다' }] }
      ],
      tests: {
        bulb: { name: '전구', cond: '전구의 종류', options: ['백열전구', 'LED 전구'], same: '밝기, 켠 시간', note: '백열전구는 필라멘트를 뜨겁게 달구어 빛을 내요.' },
        house: { name: '단열', cond: '집의 벽과 창문', options: ['단열 안 함', '단열함'], same: '집의 크기, 처음 온도, 바깥 온도', note: '열은 온도가 높은 곳에서 낮은 곳으로 이동해요. 단열은 열이 이동하는 것을 줄이는 방법이에요.' }
      },
      notebookTitle: '효율 수첩',
      notebook: [
        '같은 일을 하면서 에너지를 더 적게 쓰면 에너지를 효율적으로 이용하는 거예요.',
        '백열전구는 전기 에너지의 많은 부분이 열로 나와요.',
        '단열한 집은 열이 밖으로 천천히 나가서 난방을 덜 해도 돼요.'
      ],
      choiceAsk: '우리 집이나 학교에서 무엇을 바꿀 수 있나요?',
      choices: [{ id: 'led', text: '전등을 LED로 바꾸기' }, { id: 'ins', text: '벽과 창문을 단열하기' }, { id: 'off', text: '안 쓰는 전등 끄기' }, { id: 'etc', text: '다른 방법' }],
      writeAsk: '어디를 어떻게 바꿀지, 그 까닭은 무엇인지 실험 결과를 근거로 써 보세요.',
      cardAsk: '내가 바꿀 것: ',
      starters: ['우리 집은 ', '우리 학교는 ', '실험에서 ', '왜냐하면 '],
      cardNote: '칸 수는 같은 실험 안에서만 비교해요.',
      finish: '집과 학교 개선하기'
    },

    4: {
      question: '한정된 자원으로 마을을 오래 유지하려면 어떤 선택을 해야 할까?',
      labTitle: '5번의 차례 동안 마을을 운영해 보세요',
      predictions: [
        { id: 'stock', tag: '자원', text: '한정된 자원으로 전기를 계속 만들면, 남은 자원은', short: '남은 한정된 자원은', options: [{ id: 'less', text: '줄어든다' }, { id: 'same', text: '그대로다' }, { id: 'more', text: '늘어난다' }] },
        { id: 'fix', tag: '시설', text: '시설을 개선하면, 다음 차례에 필요한 에너지는', short: '개선 뒤 필요한 양은', options: [{ id: 'less', text: '줄어든다' }, { id: 'same', text: '그대로다' }, { id: 'more', text: '늘어난다' }] },
        { id: 'sky', tag: '날씨', text: '날씨가 바뀌면, 재생에너지로 만드는 전기의 양은', short: '날씨 따라 발전량은', options: [{ id: 'diff', text: '달라진다' }, { id: 'same', text: '그대로다' }] }
      ],
      powers: [{ id: 'fossil', text: '한정된 자원' }, { id: 'renew', text: '재생에너지' }, { id: 'mix', text: '함께' }],
      uses: ['아껴 쓰기', '보통', '많이'],
      builds: ['하지 않기', '개선하기'],
      days: { clear: '맑음', rain: '비', windy: '바람 강함', cloudy: '흐림' },
      lives: ['많이 불편해요', '불편해요', '조금 불편해요', '편안해요'],
      rule: '한정된 자원은 석유, 석탄처럼 쓰면 줄어드는 자원이에요. ‘함께’는 재생에너지를 먼저 쓰고 모자란 만큼만 한정된 자원을 써요.',
      buildNote: '개선하면 재료로 자원 1칸을 쓰고, 다음 차례부터 에너지가 1칸 덜 필요해요. 두 번까지 할 수 있어요.',
      notebookTitle: '마을 운영 수첩',
      notebook: [
        '하나의 정답은 없어요. 남은 자원과 주민의 생활을 함께 살펴보세요.',
        '재생에너지는 다시 쓸 수 있지만, 날씨에 따라 만드는 양이 달라요.',
        '시설을 개선하면 처음에는 자원이 들지만, 그 뒤로 에너지를 덜 써요.'
      ],
      writeAsk: '자원을 지금처럼 계속 쓰면 어떻게 될까요? 내가 한 선택과 연결해 써 보세요.',
      cardAsk: '자원을 지금처럼 계속 쓰면',
      starters: ['자원을 지금처럼 계속 쓰면 ', '나는 ', '왜냐하면 ', '다음에는 '],
      cardNote: '막대는 남은 한정된 자원이에요.',
      finish: '마을 완성하기'
    }
  }
};
