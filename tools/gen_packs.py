#!/usr/bin/env python3
"""타입 아레나 문장팩 생성기 — packs.js

5개 팩(일상·짧은 단어·긴 문장·숫자·기호·영문) × 3 난이도(쉬움·보통·어려움).
난이도마다 120~160문장, 팩 안에서 중복 없음. 같은 입력이면 같은 파일이 나온다(seed 고정).

  python3 tools/gen_packs.py            # packs.js 생성
  python3 tools/gen_packs.py --table    # 팩×난이도 문장 수만 표로
"""
import json
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "packs.js")
random.seed(20261208)

PACK_META = [
    {"id": "daily", "name": "일상 문장", "desc": "매일 쓰는 말투의 짧고 자연스러운 문장"},
    {"id": "short", "name": "짧은 단어", "desc": "2~5글자 단어를 빠르게 끊어 치기"},
    {"id": "long", "name": "긴 문장", "desc": "두세 마디가 이어지는 긴 문장"},
    {"id": "numeric", "name": "숫자·기호", "desc": "시각·금액·전화번호·기호 섞인 입력"},
    {"id": "english", "name": "영문", "desc": "영단어와 짧은 영어 문장"},
]
LEVEL_META = [
    {"id": "easy", "name": "쉬움", "desc": "짧고 자주 쓰는 말"},
    {"id": "normal", "name": "보통", "desc": "조금 길고 받침이 섞인 말"},
    {"id": "hard", "name": "어려움", "desc": "길고 조합이 많은 말"},
]
TARGET = {"easy": 150, "normal": 140, "hard": 130}

# ────────────────────────────────────────────── 일상 문장
S = ["나는", "우리는", "너는", "친구가", "동생이", "엄마가", "아빠가", "선생님이", "손님이", "사장님이", "누나가", "형이"]
T = ["아침에", "점심에", "저녁에", "오늘", "내일", "지금", "학교에서", "집에서", "회사에서", "가게에서", "주말에", "밤에"]
VO = [
    ("물을", "마셔요"), ("밥을", "먹어요"), ("커피를", "마셔요"), ("책을", "읽어요"), ("숙제를", "해요"),
    ("청소를", "해요"), ("빨래를", "해요"), ("운동을", "해요"), ("노래를", "불러요"), ("사진을", "찍어요"),
    ("편지를", "써요"), ("전화를", "걸어요"), ("문을", "열어요"), ("불을", "껐어요"), ("옷을", "입어요"),
    ("신발을", "신어요"), ("창문을", "열어요"), ("컵을", "씻어요"), ("가방을", "챙겨요"), ("지갑을", "찾아요"),
]
VJOIN = [
    ("물을", "마시고", "책을", "읽어요"), ("밥을", "먹고", "커피를", "마셔요"), ("커피를", "마시고", "숙제를", "해요"),
    ("책을", "읽고", "노래를", "불러요"), ("숙제를", "하고", "운동을", "해요"), ("청소를", "하고", "빨래를", "해요"),
    ("빨래를", "하고", "창문을", "열어요"), ("운동을", "하고", "물을", "마셔요"), ("노래를", "부르고", "사진을", "찍어요"),
    ("사진을", "찍고", "편지를", "써요"), ("편지를", "쓰고", "전화를", "걸어요"), ("전화를", "걸고", "가방을", "챙겨요"),
    ("창문을", "열고", "옷을", "입어요"), ("옷을", "입고", "신발을", "신어요"), ("가방을", "챙기고", "문을", "열어요"),
]
ADV = ["천천히", "조금", "다시", "꼭", "미리", "같이", "혼자", "바로", "자주", "가끔"]
COND = [
    ("비가 오면", "우산을 챙겨요"), ("시간이 있으면", "산책을 해요"), ("배가 고프면", "밥을 먹어요"),
    ("날이 좋으면", "창문을 열어요"), ("일이 끝나면", "집에 가요"), ("친구가 오면", "같이 놀아요"),
    ("돈이 모이면", "여행을 가요"), ("잠이 오면", "일찍 자요"), ("길이 막히면", "지하철을 타요"),
    ("비가 그치면", "빨래를 해요"), ("숙제가 끝나면", "게임을 해요"), ("주말이 되면", "청소를 해요"),
]
RESULT = ["기분이 좋아요", "정말 재미있어요", "조금 피곤해요", "시간이 빨리 가요", "생각보다 괜찮아요", "다시 하고 싶어요"]


def daily(level):
    out = []
    seen = set()

    def add(s):
        s = s.strip()
        if len(s) >= 6 and s not in seen:
            seen.add(s)
            out.append(s)

    if level == "easy":
        for a in S:
            for b in T:
                for o, v in VO:
                    add(f"{a} {b} {o} {v}")
    elif level == "normal":
        for a in S:
            for adv in ADV:
                for o, v in VO:
                    add(f"{a} {o} {adv} {v}")
        for c, r in COND:
            for t in T[:6]:
                add(f"{t} {c} {r}")
    else:
        for a in S:
            for o1, g1, o2, p2 in VJOIN:
                add(f"{a} {o1} {g1} {o2} {p2}.")
        for c, r in COND:
            for res in RESULT:
                add(f"{c} {r}. {res}.")
    random.shuffle(out)
    return out[:TARGET[level]]


# ────────────────────────────────────────────── 짧은 단어
W2 = """사과 포도 딸기 오이 무 배 감 밥 국 빵 우유 물 차 커피 주스 국수 라면 김밥 떡 과자 사탕
개 소 말 닭 오리 곰 여우 사자 토끼 쥐 뱀 새 책 연필 공책 가방 신발 모자 안경 시계 우산 열쇠 문 창문
의자 탁자 침대 컵 접시 수저 냄비 집 학교 회사 가게 시장 병원 공원 은행 역 방 부엌 마당 길 하늘 구름 비
눈 바람 해 달 별 산 강 바다 나무 꽃 풀 돌 흙 코 입 귀 손 발 다리 머리 어깨 팔 배 등 얼굴 목 이 시간
오늘 내일 어제 아침 점심 저녁 밤 낮 사람 친구 가족 엄마 아빠 동생 형 누나 문장 그림 노래 영화 사진 운동
숙제 시험 성적 계획 약속 전화 문자 뉴스 게임 공부 일기 편지 선물 생일 회의 출근 퇴근 월급 카드 값 잔액
주말 휴일 여행 비행 기차 버스 택시 자전거 운동장 도서관 화장실 냉장고 세탁기 청소기 지우개 필통 종이 노트
""".split()
W3 = """고양이 강아지 사과나무 자전거 자동차 비행기 지하철 기차역 버스정류장 횡단보도 신호등
우산꽂이 책상다리 창문틀 시계바늘 냉장고 세탁기 청소기 전자레인지 정수기 커피잔 밥그릇 국그릇 수저통
도마접시 프라이팬 냄비뚜껑 행주걸이 빗자루 쓰레기통 휴지걸이 수건걸이 옷걸이 신발장 우체국 소방서 경찰서
도서관 미술관 박물관 체육관 운동장 놀이터 주차장 세탁소 이발소 편의점 약국 빵집 커피숍 문구점 철물점
사무실 회의실 탕비실 창고실 계단참 엘리베이터 주차장 출입문 비상구 소화기 안내판 게시판 시간표 달력
가족사진 여행가방 목도리 장갑 한 켤레 운동화 샌들 슬리퍼 우비 방수포 손수건 손거울 머리핀 머리끈
스마트폰 충전기 이어폰 헤드폰 마우스 키보드 모니터 노트북 태블릿 프린터 스캐너 공유기 리모컨
""".split()
W45 = """아침식사 점심시간 저녁식사 주말나들이 생일파티 결혼식장 졸업사진 여행계획 준비물 목록
출퇴근길 대중교통 환승역 정류장앞 자전거도로 횡단보도앞 보행자우선 신호대기 안전벨트 방향지시등
주차금지구역 속도제한구간 어린이보호구역 노인보호구역 소방차전용구역 비상주차공간 장애인주차구역
냉장고정리 분리수거 재활용수거 음식물쓰레기 대형폐기물 폐건전지 형광등수거 헌옷수거함
가계부정리 예산계획 고정지출 변동지출 저축목표 비상금통장 자동이체 카드결제 계좌이체 입금확인
출근준비 퇴근정리 업무보고 회의자료 발표준비 마감일정 일정조정 휴가신청 연차사용 초과근무
손님응대 주문접수 배달준비 포장주문 현금결제 카드결제 영수증출력 교환반품 환불요청 재고확인
""".split()


def short(level):
    pool = {"easy": W2, "normal": W3, "hard": W45}[level]
    out, seen = [], set()
    for w in pool:
        w = w.strip()
        if w and w not in seen:
            seen.add(w)
            out.append(w)
    # 부족하면 두 단어를 붙인 짧은 구로 채운다(자연스러운 조합만)
    if len(out) < TARGET[level]:
        second = ["정리", "확인", "준비", "시작", "마감", "점검", "기록", "보관", "정돈", "완료"] if level == "hard" else ["시간", "장소", "사람", "준비", "확인", "정도", "생각", "이야기", "모양", "느낌"]
        for a in list(out):
            for b in second:
                cand = a + " " + b
                if cand not in seen and len(out) < TARGET[level]:
                    seen.add(cand)
                    out.append(cand)
    random.shuffle(out)
    return out[:TARGET[level]]


# ────────────────────────────────────────────── 긴 문장
SUBJ = ["나는", "우리는", "친구와 나는", "동생과 나는", "가족이 함께", "선생님과 학생이", "손님과 직원이"]
WHEN = ["주말 아침에", "일이 끝난 뒤에", "비가 그친 다음에", "점심을 먹고 나서", "퇴근길에", "약속 시간보다 일찍"]
ACT = [
    "동네 공원을 천천히 걸었어요", "가까운 카페에서 커피를 마셨어요", "밀린 청소를 하나씩 정리했어요",
    "장을 보고 냉장고를 채웠어요", "오래된 친구에게 전화를 걸었어요", "새로 산 책을 조금씩 읽었어요",
    "버스를 타고 시내까지 나갔어요", "집에서 간단히 요리를 해 먹었어요", "사진을 찍으며 길을 걸었어요",
    "운동을 하고 나서 몸이 가벼웠어요", "필요한 서류를 미리 준비해 두었어요", "창문을 열고 방을 환기했어요",
]
LONG_TAIL = [
    "그런데 생각보다 시간이 금방 지나갔어요", "그래서 집에 돌아와서 바로 쉬었어요", "하지만 날씨가 갑자기 흐려졌어요",
    "덕분에 하루가 아주 알차게 느껴졌어요", "다음에는 조금 더 일찍 출발하려고 해요", "그 이야기를 듣고 나도 한번 해 보고 싶었어요",
    "그 순간에는 별생각이 없었는데 지금은 좋은 기억으로 남아요", "어쩌면 그게 그날 가장 잘한 선택이었는지도 몰라요",
    "그래도 끝까지 해내서 스스로 만족했어요", "그래서 다음 주에도 같은 시간에 해 보기로 했어요",
]


def long_sent(level):
    out, seen = [], set()

    def add(s):
        if s not in seen:
            seen.add(s)
            out.append(s)

    if level == "easy":
        for s in SUBJ:
            for w in WHEN:
                for a in ACT:
                    add(f"{s} {w} {a}.")
    elif level == "normal":
        for s in SUBJ:
            for w in WHEN[:5]:
                for a, t in zip(ACT, LONG_TAIL):
                    add(f"{s} {w} {a}, {t}.")
    else:
        for s in SUBJ:
            for w in WHEN:
                for a, t in zip(ACT[::2], LONG_TAIL[1::2]):
                    add(f"{s} {w} {a}. {t}.")
    random.shuffle(out)
    return out[:TARGET[level]]


# ────────────────────────────────────────────── 숫자·기호
def numeric(level):
    out, seen = [], set()

    def add(s):
        s = s.strip()
        if s and s not in seen:
            seen.add(s)
            out.append(s)

    if level == "easy":
        for _ in range(400):
            k = random.randint(0, 4)
            a, b = random.randint(1, 9), random.randint(1, 9)
            if k == 0:
                add(f"{random.randint(1,12)}월 {random.randint(1,28)}일")
            elif k == 1:
                add(f"{random.randint(1,12)}시 {random.choice([0,10,15,20,30,40,45,50])}분")
            elif k == 2:
                add(f"{a} + {b} = {a+b}")
            elif k == 3:
                add(f"{random.randint(10,99)}번째 줄")
            else:
                add(f"{random.randint(1,9)}반 {random.randint(1,20)}번")
    elif level == "normal":
        for _ in range(500):
            k = random.randint(0, 4)
            if k == 0:
                add(f"{random.randint(1000,99000):,}원")
            elif k == 1:
                add(f"010-{random.randint(1000,9999)}-{random.randint(1000,9999)}")
            elif k == 2:
                add(f"{random.randint(0,23):02d}:{random.choice([0,15,30,45]):02d}")
            elif k == 3:
                add(f"2026-{random.randint(1,12):02d}-{random.randint(1,28):02d}")
            else:
                add(f"{random.randint(1,20)}개 × {random.randint(100,9000):,}원")
    else:
        for _ in range(600):
            k = random.randint(0, 5)
            if k == 0:
                add(f"(0{random.randint(2,64)}) {random.randint(100,999)}-{random.randint(1000,9999)}")
            elif k == 1:
                add(f"₩{random.randint(10000,990000):,} / {random.randint(2,12)}개월")
            elif k == 2:
                add(f"A-{random.randint(10,99)} / B-{random.randint(10,99)}")
            elif k == 3:
                add(f"{random.randint(1,99)}.{random.randint(10,99)}% → {random.randint(1,99)}.{random.randint(10,99)}%")
            elif k == 4:
                add(f"https://tarrypotter.github.io/tw-hub/{random.choice(['type-arena','albalog','novel'])}/")
            else:
                add(f"#{random.randint(1000,9999)} · {random.randint(1,12)}월 {random.randint(1,28)}일 {random.randint(9,21)}시")
    return out[:TARGET[level]]


# ────────────────────────────────────────────── 영문
EN_W = """cat dog sun moon star book tree fire rain snow wind door wall desk chair light water happy
green blue black white small large quick slow jump walk talk read write think learn study teach drink
sleep dream smile laugh sing dance play work rest food rice milk bread cake fruit apple grape lemon
peach onion salad sugar salt spoon fork knife plate glass towel soap brush phone mouse paper note list
plan goal time week year month night noon hour start finish open close push pull turn move stop wait
help send take give make find keep hold drop pick win lose try begin bring build carry catch choose
clean climb close cook count cover draw drive fall feel fill follow grow hear hope join keep know last
lead leave lift listen look meet need offer order pass pay pull push reach remember return ride ring
run save sell serve share show sit sleep smile speak spell stand stay study swim teach tell thank
think throw touch travel try turn understand use visit wait wake walk want wash watch wear welcome
win wish wonder work worry write young early funny quiet sorry ready heavy light lucky angry busy
""".split()
EN_ADJ = """small large happy quiet bright dark clean warm cool soft hard green blue yellow purple silver
golden early late quick slow calm kind brave smart funny honest simple modern bright sunny rainy windy
cloudy snowy fresh sweet salty spicy warm cold deep wide narrow tiny huge gentle strong
""".split()
EN_NOUN = """house table window garden river mountain street market office school station coffee letter
picture music story morning evening weekend city village kitchen bedroom desk chair phone screen paper
pencil bottle basket butter cheese orange banana cookie dinner lunch breakfast movie ticket train bus
bicycle jacket sweater sneaker mirror candle blanket pillow curtain carpet lamp clock wallet key
""".split()


def english(level):
    out, seen = [], set()

    def add(s):
        s = s.strip()
        if s and s.lower() not in seen:
            seen.add(s.lower())
            out.append(s)

    if level == "easy":
        for w in EN_W:
            add(w)
        for a in EN_ADJ[:12]:
            for n in EN_NOUN:
                add(f"{a} {n}")
                if len(out) >= TARGET[level]:
                    break
            if len(out) >= TARGET[level]:
                break
    else:
        for a in EN_ADJ:
            for n in EN_NOUN:
                add(f"{a} {n}")
                if len(out) >= TARGET[level] * 2:
                    break
            if len(out) >= TARGET[level] * 2:
                break
    if level == "hard":
        verbs = ["read", "write", "open", "close", "carry", "clean", "bring", "find", "keep", "share"]
        out = []
        seen = set()
        for _ in range(400):
            v = random.choice(verbs)
            n = random.choice(EN_NOUN)
            t = random.choice(["today", "this morning", "after lunch", "before work", "tonight", "on the weekend"])
            add(f"I want to {v} the {n} {t}.")
    random.shuffle(out)
    return out[:TARGET[level]]


def build():
    data = {}
    for pack in PACK_META:
        pid = pack["id"]
        data[pid] = {}
        for lv in LEVEL_META:
            lid = lv["id"]
            if pid == "daily":
                items = daily(lid)
            elif pid == "short":
                items = short(lid)
            elif pid == "long":
                items = long_sent(lid)
            elif pid == "numeric":
                items = numeric(lid)
            else:
                items = english(lid)
            assert len(items) == len(set(items)), (pid, lid)
            data[pid][lid] = items
    return data


def main():
    data = build()
    if "--table" in sys.argv:
        print("pack\t" + "\t".join(l["id"] for l in LEVEL_META) + "\ttotal")
        grand = 0
        for p in PACK_META:
            row = [len(data[p["id"]][l["id"]]) for l in LEVEL_META]
            grand += sum(row)
            print(p["id"] + "\t" + "\t".join(str(x) for x in row) + "\t" + str(sum(row)))
        print("all\t\t\t\t" + str(grand))
        return
    js = (
        "/* generated by tools/gen_packs.py — do not edit by hand */\n"
        "window.TA_PACK_META = " + json.dumps(PACK_META, ensure_ascii=False, separators=(",", ":")) + ";\n"
        "window.TA_LEVEL_META = " + json.dumps(LEVEL_META, ensure_ascii=False, separators=(",", ":")) + ";\n"
        "window.TA_PACKS = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(js)
    print("packs.js", os.path.getsize(OUT), "bytes")
    for p in PACK_META:
        print(p["id"], [len(data[p["id"]][l["id"]]) for l in LEVEL_META])


if __name__ == "__main__":
    main()
