// 화면에 나오는 문구와 선택지. 교사가 문구를 고칠 때는 이 파일만 고치면 된다.
window.CONTENT = {
  title: '에너지 마을 만들기',
  modelNote: '학습을 위해 단순하게 만든 모형입니다.',

  experiments: [
    { id: 1, name: '자원 탐사와 자원의 유한함', ready: false },
    { id: 2, name: '발전 방식 비교', ready: true },
    { id: 3, name: '에너지 효율 비교', ready: false },
    { id: 4, name: '마을 자원 관리', ready: false }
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
  minExplain: 15
};
