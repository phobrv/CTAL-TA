from translate import *

cache = Path(sys.argv[1]) / "translations.jsonl"
translations = dict(map(json.loads, cache.read_text().splitlines()))
stems = dict(
    line.split(" ", 1) for line in Path("scripts/stems.txt").read_text().splitlines()
)
guide = Path("content/guide.md").read_text().split("### ")[1:]
tips = {part[:5]: part.split("\n## ")[0].strip() for part in guide}
assert len(tips) == 36
root = Path("content")
reasons = dict(
    line.split(" ", 1) for line in Path("scripts/reasons.txt").read_text().splitlines()
)
for name in ["vi", "en", "questions"]:
    (root / name).mkdir(parents=True, exist_ok=True)


def save(name, obj):
    (root / name).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")


def sentence(s):
    if s.startswith("Assertions may be built"):
        return "Có thể tích hợp các câu lệnh xác nhận (assertion) vào mã tự động hóa hoặc ngay trong đối tượng kiểm thử để tự động xác định kết quả đúng sai."
    if re.match(r"^[iv]+\) Start\(|^Closed, Open|^RT\d:|^(\w+ &gt; ){2}", s):
        return s
    if s.startswith(
        (
            "**IF**",
            "Enqueue(",
            "Start(),",
            "CreateQueue(",
            "Start() –",
            "Assert",
            "Dequeue(",
        )
    ) or re.search(r"\d+GB|=>|^[A-Z]\d*:|^(?:[A-Z]\d+[, ]+){2}", s):
        return s
    t = translations.get(s, s)
    t = {
        "Test implementation": "Triển khai kiểm thử",
        "Test execution": "Thực thi kiểm thử",
        "Test design": "Thiết kế kiểm thử",
        "Test analysis": "Phân tích kiểm thử",
    }.get(s, t)
    t = t.replace("TA<unk>", "TA").replace("<unk> =", "≠").replace("<unk>", '"')
    if re.search(r"\bTAs?\b", s):
        t = re.sub(
            r"(?:[Cc]ơ quan (?:quản lý|kiểm tra|kiểm thử|phân tích)|[Tt]rợ lý giảng dạy|[Cc]ác trợ lý kỹ thuật)",
            "TA",
            t,
        )
    if (
        not t
        or re.search(r"(.{6,})\1{3,}", t)
        or (len(t) < len(s) * 0.38 and len(s) > 40)
    ):
        return s
    for a, b in [
        ("nhà phân tích thử nghiệm", "chuyên viên phân tích kiểm thử"),
        ("hiến pháp kiểm tra", "bản định hướng kiểm thử"),
        ("chu kỳ đời sống phát triển phần mềm", "vòng đời phát triển phần mềm"),
        ("kỹ thuật kiểm tra", "kỹ thuật kiểm thử"),
        ("kiểm tra đám đông", "kiểm thử cộng đồng"),
        ("tạ W", "trọng lượng W"),
        ("không có hướng dẫn", "không có hướng dẫn cụ thể"),
        ("việc xem xét chuyên biệt", "review không theo cấu trúc (ad hoc)"),
        ("nhà phân tích kiểm tra", "chuyên viên phân tích kiểm thử"),
        ("trường hợp thử nghiệm", "ca kiểm thử"),
        ("trường hợp kiểm tra", "ca kiểm thử"),
        ("thử nghiệm", "kiểm thử"),
        ("xét nghiệm", "kiểm thử"),
        ("khuyết tật", "lỗi"),
        ("khiếm khuyết", "lỗi"),
        ("kiểm tra hồi quy", "kiểm thử hồi quy"),
        ("bài kiểm tra", "bài kiểm thử"),
        ("nhà phân tích kiểm thử", "chuyên viên phân tích kiểm thử"),
        ("nhà nước", "trạng thái"),
        ("chuyển đổi trạng thái", "chuyển trạng thái"),
        ("biên giới đóng cửa", "biên đóng"),
        ("biên giới", "biên"),
        ("nhà khai thác Boolean", "toán tử Boolean"),
        ("nhà khai tử", "toán tử"),
        ("tiêu chí bảo hiểm", "tiêu chí bao phủ"),
        ("bảo hiểm miền", "bao phủ miền"),
        ("mục bảo hiểm", "phần tử bao phủ"),
        ("phủ sóng", "bao phủ"),
        ("tên miền", "miền"),
        ("kiểm tra miền", "kiểm thử miền"),
        ("kiểm thử kết hợp", "kiểm thử tổ hợp"),
        ("kiểm thử đôi", "kiểm thử từng cặp"),
        ("kiểm thử đám đông", "kiểm thử cộng đồng"),
        ("kiểm thử chuyển hóa", "kiểm thử biến hình"),
        ("quan hệ chuyển hóa", "quan hệ biến hình"),
        ("lời tiên tri kiểm thử", "nguồn kết quả mong đợi"),
        ("thiết bị kiểm thử", "tài sản kiểm thử"),
        ("kiểm tra dựa trên từ khóa", "kiểm thử dựa trên từ khóa"),
        ("phát triển tăng trưởng", "phát triển tăng dần"),
        ("mỗi bước tăng", "mỗi phần tăng thêm"),
        ("mỗi bước tiến", "mỗi phần tăng thêm"),
        ("bản hợp đồng kiểm thử", "bản định hướng kiểm thử"),
        ("bản chứng minh kiểm thử", "bản định hướng kiểm thử"),
        ("đúng rồi.", "đúng."),
        ("cung trữ", "lưu trữ"),
        ("chuyến đi xung quanh", "đường đi khứ hồi"),
        ("không liên kết", "không giao nhau"),
        ("người chơi có lỗi", "người chơi có khuyết tật"),
        ("sản phẩm làm việc", "sản phẩm công việc"),
        ("nhà kiểm tra", "kiểm thử viên"),
    ]:
        t = t.replace(a, b).replace(a.capitalize(), b.capitalize())
    if t != s and "**" in s and s.startswith("**") and s.endswith("**"):
        t = "**" + t + "**"
    return t.replace("|", "&#124;")


def vi(text):
    def part(m):
        p = m.group()
        prefix = re.match(
            r"^\s*(?:#+ |\- |[a-eA-E]\) |\d+\. |TA-[\d.]+ \(K\d\) )?", p
        ).group()
        return (
            prefix
            + " ".join(
                sentence(s)
                for s in re.split(
                    r"(?<=[.?!]) (?=[A-Z0-9“])", p[len(prefix) :].rstrip()
                )
            )
            + (" " if p.endswith(" ") else "")
        )

    return "\n".join(
        line
        if line.startswith(("!", "<", "---")) or "](#page-" in line
        else re.sub(r"[^|]+", part, line)
        for line in text.split("\n")
    )


def pair(s):
    return {"en": s, "vi": vi(s)}


def pages(txt):
    return re.split('<a id="page-\\d+"></a>', txt)[1:]


answers = {}
for i, p in enumerate(pages(source("Answers")), 1):
    for line in p.splitlines():
        cols = [s.strip() for s in line.split("|")[1:-1]]
        if len(cols) == 6 and re.fullmatch("A?\\d+", cols[0]):
            answers[cols[0]] = (*cols[1:], i)
extra = {"A1": "DCAB", "A5": "ABCDBC", "A6": "264153"}
questions = []
text = source("Questions")
matches = list(re.finditer(r"^## Question #(A?\d+) \((\d) Points?\)", text, re.M))
for k, m in enumerate(matches):
    id, points = m.groups()
    correct, why, lo, level, score, ap = answers[id]
    assert score == points
    body = text[
        m.end() : matches[k + 1].start() if k + 1 < len(matches) else None
    ].split("# Appendix")[0]
    body = re.sub(r'---\s*<a id="page-\d+"></a>.*?</details>', "", body, flags=re.S)
    body = re.split("Select (?:ONE|TWO) Option", body)[0].strip()
    parts = re.split(r"^([a-e])\) ", body, flags=re.M)
    opts = [dict(id=a, **pair(b.strip())) for a, b in zip(parts[1::2], parts[2::2])]
    key = list(extra[id]) if id in extra else correct.split(", ")
    kind = (
        "order"
        if id == "A1"
        else "match"
        if id in extra
        else "multiple"
        if len(key) > 1
        else "single"
    )
    explanation = {"en": why.replace("<br>", "\n\n").replace(" • ", "\n\n- "), "vi": ""}
    explanation["vi"] = vi(explanation["en"])
    explanation["vi"] = (
        reasons[id]
        + "\n\n---\n\n**Chi tiết từ đáp án gốc · Dịch máy**\n\n"
        + explanation["vi"]
    )
    if id in ["14", "25"]:
        erratum = (
            "The supplied answer key scores C, but the two missing configurations in the rationale are i and ii (option A) in the supplied question paper."
            if id == "14"
            else "The final sentence of the supplied rationale says T. MR2 and option D both use S."
        )
        explanation["en"] = (
            "**Source discrepancy:** " + erratum + "\n\n---\n\n" + explanation["en"]
        )
    question = pair(parts[0].strip())
    question["vi"] = (
        question["vi"].rsplit("\n", 1)[0] + "\n\n" + stems[id]
        if "\n" in question["vi"]
        else stems[id]
    )
    if id == "1":
        for o, v in zip(
            opts,
            [
                "Vì việc phát triển cũng diễn ra theo chu kỳ, với cùng các hoạt động ở mỗi phần tăng thêm.",
                "Vì công việc của TA trong mỗi phần tăng thêm chỉ giới hạn ở phân tích và thiết kế kiểm thử.",
                "Vì TA tham gia ngay khi bắt đầu phát triển từng phần tăng thêm.",
                "Vì mỗi lần tăng thêm đều tạo ra một phần mới của phần mềm cần được kiểm thử.",
            ],
        ):
            o["vi"] = v
    if id == "7":
        for o in opts:
            o["vi"] = o["en"].replace(" and ", " và ")
        for a, b in [
            ("creates an empty queue", "tạo hàng đợi rỗng"),
            ("inserts element e at the end of the queue", "thêm e vào cuối hàng đợi"),
            (
                "removes an element from the beginning of the queue",
                "lấy phần tử đầu hàng đợi ra",
            ),
            (
                "a composite keyword equivalent to the sequence of keywords",
                "từ khóa tổng hợp tương đương chuỗi lệnh",
            ),
            (
                "checks if there is an element e at the beginning of the queue",
                "kiểm tra e có ở đầu hàng đợi không",
            ),
            ("checks if the queue is empty", "kiểm tra hàng đợi có rỗng không"),
            (
                "if not, the system returns an error message",
                "nếu không, hệ thống báo lỗi",
            ),
        ]:
            question["vi"] = question["vi"].replace(a, b)
    questions.append(
        dict(
            id=id,
            source="ISTQB® CTAL-TA v4.0 GA · 2025/05/02",
            type=kind,
            chapter=int(lo[3]),
            lesson=lo[3:6],
            learningObjective=lo,
            kLevel=level,
            points=int(points),
            requiredAnswers=len(key),
            question=question,
            options=opts,
            **(
                {
                    "allowedValues": list("123456" if id == "A6" else "ABCD"),
                    "slots": [
                        ("X" if id == "A6" else "") + str(j + 1)
                        for j in range(len(key))
                    ],
                }
                if id in extra
                else {}
            ),
            correctAnswers=key,
            explanation=explanation,
            questionPage=text[: m.start()].count('<a id="page-'),
            answerPage=ap,
        )
    )
assert len(questions) == 53 and sum(q["points"] for q in questions[:45]) == 78
save("questions/sample-exam.json", questions[:45])
save("questions/additional-questions.json", questions[45:])

titles = {
    "front": "Bìa, bản quyền và mục lục",
    "0": "Giới thiệu và mục tiêu chứng chỉ",
    "1": "Nhiệm vụ trong quy trình kiểm thử",
    "1.1": "Vòng đời phát triển phần mềm",
    "1.2": "Hoạt động của Test Analyst",
    "1.3": "Sản phẩm công việc và công cụ",
    "2": "Kiểm thử dựa trên rủi ro",
    "2.1": "Phân tích rủi ro",
    "2.2": "Kiểm soát rủi ro",
    "3": "Phân tích và thiết kế kiểm thử",
    "3.1": "Kỹ thuật dựa trên dữ liệu",
    "3.2": "Kỹ thuật dựa trên hành vi",
    "3.3": "Kỹ thuật dựa trên quy tắc",
    "3.4": "Kiểm thử dựa trên kinh nghiệm",
    "3.5": "Lựa chọn kỹ thuật phù hợp",
    "4": "Đặc tính chất lượng",
    "4.1": "Chức năng",
    "4.2": "Tính dễ sử dụng",
    "4.3": "Tính linh hoạt",
    "4.4": "Khả năng tương thích",
    "5": "Phòng ngừa lỗi phần mềm",
    "5.1": "Thực hành phòng ngừa lỗi",
    "5.2": "Phát hiện lỗi trong cùng giai đoạn",
    "5.3": "Giảm tái diễn lỗi",
    "6": "Tài liệu tham khảo",
    "7": "Mục tiêu và cấp độ nhận thức",
    "8": "Ma trận truy vết",
    "9": "Ghi chú phiên bản",
    "10": "Từ viết tắt",
    "11": "Thuật ngữ chuyên ngành",
    "12": "Mô hình chất lượng",
    "13": "Nhãn hiệu",
    "14": "Chỉ mục",
}
sy = source("Syllabus")
heads = list(re.finditer(r"^(?:# (\d+) |## ([1-5]\.\d) ).*$", sy, re.M))
starts = [("front", 0)] + [(m[1] or m[2], m.start()) for m in heads]
assert list(titles) == [v for v, _ in starts]
lessons = []
objectives = dict(
    zip(
        tips,
        """Tóm tắt cách TA tham gia trong các mô hình vòng đời phát triển phần mềm khác nhau.
Tóm tắt nhiệm vụ của TA trong phân tích kiểm thử.
Tóm tắt nhiệm vụ của TA khi thiết kế kiểm thử.
Tóm tắt nhiệm vụ của TA khi triển khai kiểm thử.
Tóm tắt nhiệm vụ của TA khi thực thi kiểm thử.
Phân biệt ca kiểm thử mức cao và mức thấp.
Giải thích các tiêu chí chất lượng của ca kiểm thử.
Nêu ví dụ về yêu cầu môi trường kiểm thử.
Giải thích vấn đề xác định kết quả mong đợi (test oracle problem) và các giải pháp.
Nêu ví dụ về yêu cầu dữ liệu kiểm thử.
Dùng kiểm thử dựa trên từ khóa để phát triển kịch bản kiểm thử.
Tóm tắt các loại công cụ quản lý testware.
Tóm tắt đóng góp của TA trong phân tích rủi ro sản phẩm.
Phân tích tác động của thay đổi để xác định phạm vi kiểm thử hồi quy.
Áp dụng kiểm thử miền.
Áp dụng kiểm thử tổ hợp.
Tóm tắt lợi ích và giới hạn của kiểm thử ngẫu nhiên.
Giải thích kiểm thử CRUD.
Áp dụng kiểm thử chuyển trạng thái.
Áp dụng kiểm thử dựa trên kịch bản.
Áp dụng kiểm thử bảng quyết định.
Áp dụng kiểm thử biến hình.
Soạn bản định hướng kiểm thử (test charter) cho một phiên kiểm thử.
Chuẩn bị checklist hỗ trợ kỹ thuật kiểm thử dựa trên kinh nghiệm.
Nêu ví dụ về lợi ích và giới hạn của kiểm thử cộng đồng.
Chọn kỹ thuật phù hợp để giảm rủi ro sản phẩm trong tình huống cụ thể.
Giải thích lợi ích và rủi ro khi tự động hóa thiết kế kiểm thử.
Phân biệt kiểm thử tính đúng đắn, tính phù hợp và tính đầy đủ của chức năng.
Giải thích đóng góp của TA trong kiểm thử tính dễ sử dụng.
Giải thích đóng góp của TA trong kiểm thử khả năng thích nghi và cài đặt.
Giải thích đóng góp của TA trong kiểm thử khả năng liên tác.
Giải thích cách TA góp phần phòng ngừa lỗi.
Sử dụng mô hình đối tượng kiểm thử để tìm lỗi trong đặc tả.
Áp dụng kỹ thuật review để tìm lỗi trong cơ sở kiểm thử.
Phân tích kết quả kiểm thử để xác định cơ hội cải thiện việc phát hiện lỗi.
Giải thích cách phân loại lỗi hỗ trợ phân tích nguyên nhân gốc.""".splitlines(),
        strict=True,
    )
)
for i, (id, a) in enumerate(starts):
    b = starts[i + 1][1] if i + 1 < len(starts) else len(sy)
    en = sy[a:b].strip()
    pg = max(1, sy[:a].count('<a id="page-'))
    tail = re.search(
        r'\n---\s*<a id="page-\d+"></a>\s*<details><summary>PDF[^<]+</details>$', en
    )
    if tail:
        en = en[: tail.start()]
    vn = vi(en)
    content_tips = [
        v for key, v in tips.items() if key.startswith(id + ".") and "." in id
    ]
    for key, tip in tips.items():
        label = tip.split("\n")[0]
        vn = re.sub(r"^### " + re.escape(key) + r" .*", "### " + label, vn, flags=re.M)
        vn = re.sub(
            r"^(TA-" + re.escape(key) + r" \(K\d\)) .*",
            lambda m: m[1] + " · " + objectives[key],
            vn,
            flags=re.M,
        )
    if content_tips:
        head, rest = vn.split("\n", 1)
        vn = (
            head
            + "\n\n## Ghi nhớ và ví dụ bổ sung\n\n"
            + "\n\n".join("### " + v for v in content_tips)
            + "\n\n---\n\n## Giáo trình · Bản dịch tham khảo\n"
            + rest
        )
    if id == "0":
        vn = (
            re.sub(r"^## 0\.6 .*", "## 0.6 Kỳ thi chứng chỉ CTAL-TA", vn, flags=re.M)
            .replace("0.7 Đăng bằng", "0.7 Công nhận chương trình đào tạo")
            .replace("0.9 Tỷ lệ chi tiết", "0.9 Mức độ chi tiết")
        )
    if id == "3.1":
        vn = vn.replace("bảo hiểm", "bao phủ").replace("phủ bảo hiểm", "bao phủ")
    if id != "front":
        vn = re.sub("^#+ .*", f"# {id} · {titles[id]}", vn, count=1)
        if id in ("1", "2", "3", "4", "5"):
            vn = vn.replace(
                "\n",
                f"\n\n**Thời lượng đào tạo:** {[225, 90, 615, 60, 225][int(id) - 1]} phút.\n",
                1,
            )
    else:

        def toc(m):
            num = m[1]
            title = titles.get(num) or (
                tips[num].split("\n")[0][6:] if num in tips else None
            )
            return num + " " + title + " · " if title else m[0]

        vn = re.sub(r"^(\d+(?:\.\d+)*) .*? · ", toc, vn, flags=re.M)
        vn = re.sub(
            r"# Kiểm tra viên có chứng nhận.*?---",
            """# ISTQB® Certified Tester Advanced Level – Test Analyst (CTAL-TA)

## Giáo trình v4.0 · Chuyên viên phân tích kiểm thử nâng cao

International Software Testing Qualifications Board

> Bản dịch máy hỗ trợ tự học, có ghi chú bổ sung. Khi có khác biệt, hãy đối chiếu bản tiếng Anh gốc.

---""",
            vn,
            flags=re.S,
        )
        vn = (
            vn.replace(
                "Hội đồng Sắc chuẩn kiểm tra phần mềm quốc tế",
                "International Software Testing Qualifications Board",
            )
            .replace("Nhà sản phẩm", "Product Owner")
            .replace("# Bảng nội dung", "# Mục lục")
        )
    if id == "1.3":
        notes, marker, translated = vn.partition("## Giáo trình · Bản dịch tham khảo")
        vn = (
            notes
            + marker
            + re.sub(
                r"(### 1\.3\.4 [^\n]+)\n\n.*?(?=\n---\n)",
                r"""\1

Trong kiểm thử động, cần có **test oracle** để xác định kết quả mong đợi. Lý tưởng nhất là tìm được thông tin này trong cơ sở kiểm thử, ví dụ đặc tả bằng văn bản hoặc đặc tả hình thức. Kinh nghiệm và kiến thức của con người về đối tượng kiểm thử cũng có thể đóng vai trò oracle. Đôi khi cần tự động hóa việc xác định kết quả, chẳng hạn khi dữ liệu được sinh tự động hoặc việc huy động chuyên gia quá tốn kém.

Khi cơ sở kiểm thử chưa đủ rõ hoặc bản thân hệ thống phức tạp, có thể không tìm được cách xác định kết quả đúng với chi phí hợp lý. Đó là **test oracle problem**. Nguyên nhân thường gặp gồm dữ liệu phức tạp, tính bất định (ví dụ hệ thống AI), hành vi mang tính xác suất, hoặc yêu cầu thiếu hay mơ hồ.
""",
                translated,
                flags=re.S,
            )
        )
        vn = re.sub(
            "^- .*?(?:Phép-pháp|Pseudo-oracle).*$",
            "- Hệ thống đối chứng (pseudo-oracle) được phát triển độc lập nhưng đáp ứng cùng đặc tả, chẳng hạn hệ thống cũ hoặc phiên bản đơn giản hơn. Xây dựng riêng một hệ thống đối chứng có thể tốn kém nhưng thường gặp ở hệ thống trọng yếu.",
            vn,
            flags=re.M,
        )
    vn = vn.replace("Phân tích đám đông", "Kiểm thử cộng đồng").replace(
        "bảo hiểm tên miền", "bao phủ miền"
    )
    vn = vn.replace("(assets/", "(../../assets/")
    en = en.replace("(assets/", "(../../assets/")
    lessons.append(
        dict(
            id=id,
            title=titles[id],
            page=pg,
            study=bool(re.fullmatch(r"[1-5](?:\.\d)?", id)),
        )
    )
    for lang, v in [("en", en), ("vi", vn)]:
        (root / lang / (id + ".md")).write_text(v + "\n")
save("lessons.json", lessons)
combined = []
for l in lessons:
    body = (
        (root / "vi" / (l["id"] + ".md"))
        .read_text()
        .replace("../../assets/", "assets/")
    )
    if l["id"] != "front" and not any(
        f'id="page-{l["page"]}"' in block for block in combined
    ):
        page = l["page"]
        body = (
            f'<a id="page-{page}"></a>\n\n<details><summary>PDF · {page} / 77</summary>\n\n![PDF {page}](assets/syllabus/{page:02}.png)\n\n</details>\n\n'
            + body
        )
    combined.append(body)
Path("CTAL-TA-v4.0-VI.md").write_text("\n\n---\n\n".join(combined))
