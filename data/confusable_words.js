/* ============================================================================
 * 2.6 BẢN ĐỒ TỪ DỄ NHẦM LẪN, ĐỒNG ÂM & CẬN NGHĨA CAO CẤP — JLPT N1
 * - Tab 1: Đồng âm khác chữ N1 (quét tự động kho 7.302 từ Jlen N1 + vocab31 + Tủ JLPT)
 * - Tab 2: 24 cặp Cận nghĩa học thuật N1 【類義語・使い分け】 hay ra nhất trong Mondai 3 & 4
 * - Tab 3: 25 nhóm Kanji gần nét trình độ N1 cực dễ nhìn nhầm trong Mondai 1 & Đọc hiểu
 * - Trắc nghiệm bẫy dễ nhầm (distractors cùng nhóm) đồng bộ trực tiếp FSRS-6 & Sổ câu sai
 * ============================================================================ */
(function () {
  'use strict';

  const N1_SYNONYM_DIFFS = [
    { id: 'n1d_01', tag: 'Mondai 3–4', jp: '踏襲 vs 継承', reading: 'とうしゅう / けいしょう', meaning: 'Kế tục nguyên xi lối cũ vs Kế thừa phát triển di sản', parts: [{ head: '踏襲（とうしゅう）', body: 'Giữ nguyên phương châm, tiền lệ, cách làm cũ không thay đổi (前例・方針を踏襲する).' }, { head: '継承（けいしょう）', body: 'Thừa kế truyền thống, văn hóa, quyền lợi, ngôi vị từ thế hệ trước (伝統・王位を継承する).' }], example: '新社長は前任者の経営方針をそのまま踏襲すると発表した。', exampleVi: 'Tân giám đốc tuyên bố sẽ giữ nguyên phương châm kinh doanh của người tiền nhiệm.' },
    { id: 'n1d_02', tag: 'Mondai 3–4', jp: '網羅 vs 包括', reading: 'もうら / ほうかつ', meaning: 'Thu thập không sót chi tiết vs Bao quát tổng thể', parts: [{ head: '網羅（もうら）', body: 'Liệt kê, thu thập đầy đủ mọi mục không bỏ sót cái nào (全事例・専門用語を網羅する).' }, { head: '包括（ほうかつ）', body: 'Gói gọn, bao hàm nhiều lĩnh vực trong một khung chung (包括的な協定を結ぶ).' }], example: 'この辞典はN1レベルの重要語彙をほぼすべて網羅している。', exampleVi: 'Cuốn từ điển này thu thập gần như không sót từ vựng trọng yếu nào của cấp N1.' },
    { id: 'n1d_03', tag: 'Mondai 3–4', jp: '払拭 vs 一掃', reading: 'ふっしょく / いっそう', meaning: 'Xóa tan nỗi lo/định kiến vs Quét sạch tệ nạn/tồn đọng', parts: [{ head: '払拭（ふっしょく）', body: 'Xóa bỏ tâm lý tiêu cực, nghi ngờ, tai tiếng trừu tượng (不安・疑惑・悪評を払拭する).' }, { head: '一掃（いっそう）', body: 'Quét sạch một lượt những thứ xấu, rác, tệ nạn trên diện rộng (汚職・在庫を一掃する).' }], example: '丁寧な説明によって、消費者の不安を払拭することができた。', exampleVi: 'Nhờ giải thích cặn kẽ, công ty đã xóa tan được nỗi bất an của người tiêu dùng.' },
    { id: 'n1d_04', tag: 'Bình luận N1', jp: '顕著 vs 際立つ', reading: 'けんちょ / きわだつ', meaning: 'Biểu hiện rõ rệt (xu hướng/chênh lệch) vs Nổi bật vượt trội', parts: [{ head: '顕著（けんちょ）', body: 'Văn viết học thuật: xu hướng, sự khác biệt, triệu chứng thể hiện rõ (傾向・差・効果が顕著だ).' }, { head: '際立つ（きわだつ）', body: 'Nổi bật hẳn lên giữa xung quanh, thường mang nghĩa ấn tượng (美しさ・才能が際立つ).' }], example: '近年、都市部と地方の人口格差がいっそう顕著になっている。', exampleVi: 'Những năm gần đây, chênh lệch dân số giữa đô thị và địa phương ngày càng rõ rệt.' },
    { id: 'n1d_05', tag: 'Bình luận N1', jp: '暫定 vs 仮定', reading: 'ざんてい / かてい', meaning: 'Tạm thời chờ chốt chính thức vs Giả định để suy luận', parts: [{ head: '暫定（ざんてい）', body: 'Quyết định/biện pháp tạm thời trong lúc chờ phương án chính thức (暫定措置・暫定予算).' }, { head: '仮定（かてい）', body: 'Giả sử một điều chưa chắc có thật để lập luận (もし〜と仮定すれば).' }], example: '正式な代表が決まるまで、暫定的な体制で業務を進める。', exampleVi: 'Cho đến khi chốt đại diện chính thức, công việc sẽ vận hành theo cơ chế tạm thời.' },
    { id: 'n1d_06', tag: 'Mondai 3–4', jp: '緻密 vs 精巧', reading: 'ちみつ / せいこう', meaning: 'Chặt chẽ, tỉ mỉ (kế hoạch/lập luận) vs Tinh xảo (đồ vật/máy móc)', parts: [{ head: '緻密（ちみつ）', body: 'Dùng cho tư duy, kế hoạch, tính toán, khảo sát cực kỳ chi tiết (緻密な計画・分析・計算).' }, { head: '精巧（せいこう）', body: 'Dùng cho đồ thủ công, mô hình, máy móc chế tác khéo léo (精巧な模型・時計・偽札).' }], example: '犯人は極めて緻密な計画を立てて犯行に及んだ。', exampleVi: 'Hung thủ đã lập một kế hoạch cực kỳ chặt chẽ tỉ mỉ để gây án.' },
    { id: 'n1d_07', tag: 'Mondai 3–4', jp: '頓挫 vs 挫折', reading: 'とんざ / ざせつ', meaning: 'Dự án đình trệ đổ vỡ giữa chừng vs Cá nhân nản chí bỏ cuộc', parts: [{ head: '頓挫（とんざ）', body: 'Kế hoạch, dự án, đàm phán đang chạy thì vấp rào cản phải dừng lại (計画・交渉が頓挫する).' }, { head: '挫折（ざせつ）', body: 'Con người gục ngã, mất ý chí hoặc từ bỏ ước mơ giữa chừng (夢に挫折する・挫折を味わう).' }], example: '資金不足により、再開発プロジェクトは頓挫を余儀なくされた。', exampleVi: 'Do thiếu vốn, dự án tái phát triển buộc phải rơi vào cảnh đình trệ giữa chừng.' },
    { id: 'n1d_08', tag: 'Mondai 3–4', jp: '凌駕 vs 圧倒', reading: 'りょうが / あっとう', meaning: 'Vượt qua cả đối thủ đứng trên vs Áp đảo hoàn toàn', parts: [{ head: '凌駕（りょうが）', body: 'Vượt lên cao hơn đối tượng vốn được coi là chuẩn mực/đàn anh (師を凌駕する・人間を凌駕するAI).' }, { head: '圧倒（あっとう）', body: 'Đè bẹp bằng sức mạnh/số lượng vượt trội hoặc làm choáng ngợp (相手を圧倒する).' }], example: '新興国の技術力は、今や先進国を凌駕する勢いを見せている。', exampleVi: 'Năng lực công nghệ của các nước mới nổi nay đang cho thấy đà vượt qua cả các nước phát triển.' },
    { id: 'n1d_09', tag: 'Bình luận N1', jp: '乖離 vs 隔たり', reading: 'かいり / へだたり', meaning: 'Lệch pha xa rời (lý thuyết vs thực tế) vs Khoảng cách ngăn cách', parts: [{ head: '乖離（かいり）', body: 'Hai thứ vốn phải gắn liền (như giá cả - giá trị, chính sách - thực tế) bị tách rời nhau (現実から乖離した議論).' }, { head: '隔たり（へだたり）', body: 'Khoảng cách về không gian, thời gian, thế hệ hoặc quan điểm (双方の意見に大きな隔たりがある).' }], example: '政府の経済見通しは、国民の生活実感と大きく乖離している。', exampleVi: 'Dự báo kinh tế của chính phủ đang xa rời thực tế đời sống của người dân.' },
    { id: 'n1d_10', tag: 'Bình luận N1', jp: '懐疑 vs 疑惑', reading: 'かいぎ / ぎわく', meaning: 'Hoài nghi triết học/tính hiệu quả vs Nghi ngờ bê bối/tội phạm', parts: [{ head: '懐疑（かいぎ）', body: 'Thái độ hoài nghi về chân lý, giá trị, hiệu quả của một học thuyết/chính sách (懐疑的な見方).' }, { head: '疑惑（ぎわく）', body: 'Nghi vấn có hành vi sai trái, tham nhũng, phạm pháp (汚職疑惑が浮上する).' }], example: 'その新制度の実効性に対しては、専門家からも懐疑的な声が上がっている。', exampleVi: 'Đối với tính hiệu lực thực tế của chế độ mới đó, ngay cả giới chuyên gia cũng bày tỏ thái độ hoài nghi.' },
    { id: 'n1d_11', tag: 'Động từ N1', jp: '促す vs 募る', reading: 'うながす / つのる', meaning: 'Thúc đẩy/nhắc nhở hành động vs Kêu gọi hoặc cảm xúc dâng trào', parts: [{ head: '促す（うながす）', body: 'Thúc đẩy sự phát triển hoặc khéo nhắc người khác hành động (成長・注意・再考を促す).' }, { head: '募る（つのる）', body: '① Tuyển/kêu gọi đóng góp (参加者を募る); ② Cảm xúc/nguy cơ ngày càng mạnh lên (不安・寒さが募る).' }], example: '地域の活性化を促すために、新たな補助金制度が導入された。', exampleVi: 'Để thúc đẩy sự phát triển sôi động của địa phương, chế độ trợ cấp mới đã được áp dụng.' },
    { id: 'n1d_12', tag: 'Ngữ pháp N1', jp: '踏まえる vs 則る', reading: 'ふまえる / のっとる', meaning: 'Dựa trên thực tế/bài học để suy xét vs Tuân theo đúng quy tắc/truyền thống', parts: [{ head: '踏まえる（ふまえる）', body: 'Lấy tình hình thực tế, kết quả khảo sát, bài học cũ làm cơ sở cân nhắc (現状・反省を踏まえて判断する).' }, { head: '則る（のっとる）', body: 'Làm đúng theo chuẩn mực, pháp luật, nghi thức truyền thống không làm sai lệch (法律・伝統に則って行う).' }], example: '前回の失敗を踏まえ、安全管理マニュアルを全面的に見直した。', exampleVi: 'Dựa trên bài học thất bại lần trước, chúng tôi đã rà soát lại toàn diện sổ tay quản lý an toàn.' },
    { id: 'n1d_13', tag: 'Ngữ pháp N1', jp: '鑑みる vs 顧みる', reading: 'かんがみる / かえりみる', meaning: 'Chiếu theo tiền lệ/tình hình lớn vs Ngoảnh lại tự vấn quá khứ', parts: [{ head: '鑑みる（かんがみる）', body: 'Đối chiếu với tình hình xã hội, tiền lệ nghiêm trọng để ra quyết định (諸般の事情に鑑み〜).' }, { head: '顧みる（かえりみる）', body: '① Nhìn lại chặng đường/tự kiểm điểm bản thân (過去を顧みる); ② Quan tâm chăm lo (家庭を顧みない).' }], example: '近年の自然災害の深刻さに鑑み、防災計画を抜本的に改めた。', exampleVi: 'Chiếu theo mức độ nghiêm trọng của thiên tai những năm gần đây, kế hoạch phòng chống thiên tai đã được cải tổ tận gốc.' },
    { id: 'n1d_14', tag: 'Động từ N1', jp: '培う vs 養う', reading: 'つちかう / やしなう', meaning: 'Vun đắp kinh nghiệm/kỹ thuật qua thực tiễn vs Nuôi dưỡng sức lực/năng lực', parts: [{ head: '培う（つちかう）', body: 'Tích lũy, vun đắp công nghệ, mối quan hệ, năng lực qua năm tháng dày công (長年培った技術・人脈).' }, { head: '養う（やしなう）', body: 'Nuôi sống gia đình, bồi dưỡng thể lực hoặc rèn con mắt thẩm mỹ (家族・体力・観察力を養う).' }], example: '長年の現場経験で培ったノウハウを若手に伝えていく。', exampleVi: 'Truyền đạt lại cho lớp trẻ bí quyết tích lũy được qua nhiều năm kinh nghiệm hiện trường.' },
    { id: 'n1d_15', tag: 'Tính từ N1', jp: '抜本的 vs 根本的', reading: 'ばっぽんてき / こんぽんてき', meaning: 'Cải tổ triệt để nhổ tận gốc (chính sách) vs Thuộc về bản chất gốc rễ', parts: [{ head: '抜本的（ばっぽんてき）', body: 'Luôn đi với danh từ chỉ cải cách, đối sách mạnh tay nhổ tận gốc tệ trạng (抜本的な改革・見直し・対策).' }, { head: '根本的（こんぽんてき）', body: 'Dùng rộng hơn cho cả nguyên nhân, sự khác biệt, giải pháp từ nền tảng (根本的な原因・違い・解決).' }], example: '赤字経営から脱却するには、組織の抜本的な改革が不可欠だ。', exampleVi: 'Để thoát khỏi kinh doanh thua lỗ, cải cách triệt để tận gốc tổ chức là điều không thể thiếu.' },
    { id: 'n1d_16', tag: 'Mondai 3–4', jp: '打開 vs 打破', reading: 'だかい / だは', meaning: 'Khai thông bế tắc vs Đập bỏ hủ tục/kỷ lục cũ', parts: [{ head: '打開（だかい）', body: 'Tìm lối thoát mở đường khỏi cục diện bế tắc, khó khăn (行き詰まり・難局・現状を打開する).' }, { head: '打破（だは）', body: 'Phá vỡ quy ước cũ kỹ, định kiến hoặc kỷ lục (悪習・固定観念・記録を打破する).' }], example: '議論が平行線をたどる中、事態を打開するための新提案が出された。', exampleVi: 'Giữa lúc cuộc thảo luận giậm chân tại chỗ, một đề xuất mới nhằm khai thông bế tắc đã được đưa ra.' },
    { id: 'n1d_17', tag: 'Mondai 3–4', jp: '淘汰 vs 選別', reading: 'とうた / せんべつ', meaning: 'Đào thải tự nhiên (kẻ yếu tự bị loại) vs Con người chủ động phân loại', parts: [{ head: '淘汰（とうた）', body: 'Quá trình cạnh tranh khắc nghiệt khiến cái kém chất lượng tự bị loại bỏ (自然淘汰・悪質な業者が淘汰される).' }, { head: '選別（せんべつ）', body: 'Chủ động phân chia, lọc riêng theo tiêu chuẩn chất lượng/kích cỡ (ゴミ・不良品を選別する).' }], example: '競争の激化に伴い、独自性のない企業は市場から淘汰されていった。', exampleVi: 'Cùng với cạnh tranh gay gắt, các doanh nghiệp thiếu bản sắc riêng đã dần bị đào thải khỏi thị trường.' },
    { id: 'n1d_18', tag: 'Mondai 3–4', jp: '是正 vs 改善', reading: 'ぜせい / かいぜん', meaning: 'Chấn chỉnh cái sai/bất công về đúng chuẩn vs Cải thiện cho tốt hơn', parts: [{ head: '是正（ぜせい）', body: 'Sửa điều sai trái, bất hợp pháp, bất bình đẳng trở lại đúng đắn (格差・違法状態・不均衡を是正する).' }, { head: '改善（かいぜん）', body: 'Làm cho tình trạng hiện tại tiến bộ, tốt đẹp hơn (生活習慣・職場環境・関係を改善する).' }], example: '長時間労働の是正に向けて、労働基準監督署が指導を行った。', exampleVi: 'Cơ quan thanh tra lao động đã hướng dẫn chấn chỉnh tình trạng làm việc quá giờ.' },
    { id: 'n1d_19', tag: 'Bình luận N1', jp: '介在 vs 介入', reading: 'かいざい / かいにゅう', meaning: 'Tồn tại nằm xen ở giữa vs Chủ động can thiệp vào chuyện bên khác', parts: [{ head: '介在（かいざい）', body: 'Có yếu tố/trung gian nằm ở giữa hai bên (仲介者が介在する・誤解が介在する余地がない).' }, { head: '介入（かいにゅう）', body: 'Đứng ngoài chủ động nhúng tay can thiệp vào tranh chấp/thị trường (政府が市場に介入する・内政干渉).' }], example: 'フェイクニュースの拡散には、人間の確証バイアスが深く介在している。', exampleVi: 'Trong sự lan truyền tin giả có sự hiện diện sâu sắc của thiên kiến xác nhận ở con người.' },
    { id: 'n1d_20', tag: 'Cụm từ N1', jp: '揺るぎない vs 紛れもない', reading: 'ゆるぎない / まぎれもない', meaning: 'Vững chắc không lay chuyển vs Rõ ràng không thể nhầm lẫn', parts: [{ head: '揺るぎない', body: 'Niềm tin, địa vị, quyết tâm kiên cố không gì lay chuyển được (揺るぎない信念・地位・決意).' }, { head: '紛れもない', body: 'Sự thật hiển nhiên 100%, không thể chối cãi hay nhầm với thứ khác (紛れもない事実・本物).' }], example: 'どれほど批判されようとも、彼の揺るぎない信念は変わらなかった。', exampleVi: 'Dù bị chỉ trích đến đâu, niềm tin vững chắc không lay chuyển của ông ấy vẫn không thay đổi.' }
  ];

  const VISUAL_KANJI_GROUPS = [
    ['崇 vs 祟 — Cực dễ nhầm bộ 山 ở trên hay chữ 出 ở trên!', [
      ['崇', 'SÙNG', 'tôn sùng, cao cả', '崇高 (すうこう) • 崇拝 (すうはい)'],
      ['祟', 'TÚY', 'tai họa, quở phạt tâm linh', '祟り (たたり)']
    ]],
    ['綱 vs 網 — Sợi dây thừng lớn (岡) vs Tấm lưới (亡)', [
      ['綱', 'CƯƠNG', 'dây thừng to, đại cương, kỷ cương', '大綱 (たいこう) • 綱紀 (こうき)'],
      ['網', 'VÕNG', 'tấm lưới, mạng lưới, bao quát', '網羅 (もうら) • 通信網 (つうしんもう)']
    ]],
    ['粋 vs 枠 vs 砕 — Khác bộ trái (米 / 木 / 石)', [
      ['粋', 'TÚY', 'tinh túy, sành điệu, thuần khiết', '純粋 (じゅんすい) • 粋な計らい'],
      ['枠', 'KHUNG', 'khung viền, giới hạn, hạn ngạch', '枠組み (わくぐみ) • 予算枠'],
      ['砕', 'TOÁI', 'đập vỡ, nghiền nát, thân mật', '粉砕 (ふんさい) • 砕けた話し方']
    ]],
    ['微 vs 徴 vs 懲 — Bộ giữa 山 / 王 và thêm bộ Tâm 心 ở dưới', [
      ['微', 'VI', 'nhỏ bé, tinh vi, vi mô', '微妙 (びみょう) • 微増 (びぞう)'],
      ['徴', 'TRƯNG', 'đặc trưng, triệu chứng, thu thuế', '特徴 (とくちょう) • 徴収 (ちょうしゅう)'],
      ['懲', 'TRỪNG', 'trừng phạt, răn đe, chừa tởn', '懲戒 (ちょうかい) • 懲りる (こりる)']
    ]],
    ['穫 vs 獲 vs 護 — Cùng vế phải 蒦, khác bộ trái (禾 / 犭 / 言)', [
      ['穫', 'HOẠCH', 'thu hoạch mùa màng (bộ Hòa lúa)', '収穫 (しゅうかく)'],
      ['獲', 'HOẠCH', 'săn bắt, giành được (bộ Khuyển)', '獲得 (かくとく) • 捕獲 (ほかく)'],
      ['護', 'HỘ', 'bảo hộ, che chở (bộ Ngôn)', '保護 (ほご) • 擁護 (ようご)']
    ]],
    ['憤 vs 噴 vs 墳 — Cùng phần 賁, khác bộ trái (忄 / 口 / 土)', [
      ['憤', 'PHẪN', 'phẫn nộ, bức xúc', '憤慨 (ふんがい) • 義憤 (ぎふん)'],
      ['噴', 'PHUN', 'phun trào', '噴火 (ふんか) • 噴出 (ふんしゅつ)'],
      ['墳', 'PHẦN', 'ngôi mộ cổ', '古墳 (こふん)']
    ]],
    ['撤 vs 徹 vs 轍 — Khác bộ trái (扌 / 彳 / 車)', [
      ['撤', 'TRIỆT', 'rút lui, dỡ bỏ, hủy bỏ', '撤回 (てっかい) • 撤退 (てったい)'],
      ['徹', 'TRIỆT', 'triệt để, xuyên suốt', '徹底 (てってい) • 貫徹 (かんてつ)'],
      ['轍', 'TRIẾT', 'vết bánh xe đổ', '二の舞・前車の轍 (てつ) を踏む']
    ]],
    ['慨 vs 概 vs 既 — Khác bộ trái (忄 / 木 / không)', [
      ['慨', 'KHÁI', 'cảm khái, phẫn khái', '感慨深い (かんがいぶかい) • 憤慨'],
      ['概', 'KHÁI', 'khái quát, đại khái', '概念 (がいねん) • 概要 (がいよう)'],
      ['既', 'KÝ', 'đã rồi', '既存 (きそん) • 既成事実']
    ]],
    ['堕 vs 惰 vs 随 — Rơi xuống đất (土) vs Lười biếng (忄) vs Đi theo (辶)', [
      ['堕', 'ĐỌA', 'sa đọa, rơi xuống', '堕落 (だらく)'],
      ['惰', 'ĐÃI', 'lười nhác, quán tính trì trệ', '怠惰 (たいだ) • 惰性 (だせい)'],
      ['随', 'TÙY', 'tùy theo, đi kèm', '付随 (ふずい) • 随所 (ずいしょ)']
    ]],
    ['騰 vs 謄 vs 藤 — Ngựa nhảy vọt giá (馬) vs Sao chép giấy (言) vs Cây hoa tử đằng (艹)', [
      ['騰', 'ĐẰNG', 'giá cả tăng vọt, sôi sục', '高騰 (こうとう) • 沸騰 (ふっとう)'],
      ['謄', 'ĐẰNG', 'sao lục bản sao hộ tịch', '謄本 (とうほん)'],
      ['藤', 'ĐẰNG', 'cây hoa tử đằng', '葛藤 (かっとう — xung đột nội tâm)']
    ]],
    ['諭 vs 愉 vs 癒 vs 輸 — Cùng phần 兪, khác bộ thủ', [
      ['諭', 'DỤ', 'khuyên bảo, chỉ dụ, giáo viên', '教諭 (きょうゆ) • 諭す (さとす)'],
      ['愉', 'DU', 'vui vẻ, sảng khoái', '愉快 (ゆかい)'],
      ['癒', 'DŨ', 'chữa lành, cấu kết ngầm', '癒着 (ゆちゃく) • 治癒 (ちゆ)'],
      ['輸', 'DU', 'vận tải, xuất nhập khẩu', '輸送 (ゆそう) • 輸出']
    ]],
    ['挟 vs 狭 vs 峡 — Kẹp tay (扌) vs Chật hẹp (犭) vs Hẻm núi (山)', [
      ['挟', 'HIỆP', 'kẹp ở giữa, xen vào', '挟む (はさむ) • 差し挟む'],
      ['狭', 'HIỆP', 'chật hẹp, hẹp hòi', '偏狭 (へんきょう) • 狭い'],
      ['峡', 'HIỆP', 'hẻm núi, eo biển', '海峡 (かいきょう) • 渓谷']
    ]],
    ['懇 vs 墾 vs 懲 — Khẩn thiết (心) vs Khai khẩn đất (土)', [
      ['懇', 'KHẨN', 'ân cần, thân mật, khẩn thiết', '懇親会 (こんしんかい) • 懇願 (こんがん)'],
      ['墾', 'KHẨN', 'khai hoang mở đất', '開墾 (かいこん)']
    ]],
    ['賠 vs 培 vs 陪 vs 倍 — Cùng phần 咅, khác bộ trái', [
      ['賠', 'BỒI', 'bồi thường tiền bạc (貝)', '賠償 (ばいしょう)'],
      ['培', 'BỒI', 'vun trồng, bồi dưỡng (土)', '培う (つちかう) • 栽培'],
      ['陪', 'BỒI', 'bồi thẩm, tháp tùng (阝)', '陪審員 (ばいしんいん)'],
      ['倍', 'BỘI', 'nhân đôi, gấp bội (亻)', '倍増 (ばいぞう)']
    ]],
    ['悼 vs 卓 vs 掉 — Thương tiếc (忄) vs Xuất chúng (không)', [
      ['悼', 'Điệu', 'thương tiếc người mất', '追悼 (ついとう) • 哀悼 (あいとう)'],
      ['卓', 'TRÁC', 'vượt trội, chiếc bàn', '卓越 (たくえつ) • 食卓']
    ]],
    ['潤 vs 欄 vs 瀾 — Cùng bộ Môn 門 nhưng ruột khác hẳn', [
      ['潤', 'NHUẬN', 'ẩm ướt, dồi dào, nhuận sắc', '潤沢 (じゅんたく) • 潤う (うるおう)'],
      ['欄', 'LAN', 'cột báo, ô điền, lan can', '空欄 (くうらん) • 欄外'],
      ['瀾', 'LAN', 'sóng lớn dữ dội', '波瀾万丈 (はらんばんじょう)']
    ]],
    ['倣 vs 放 vs 妨 vs 訪 — Bắt chước (亻) vs Thả ra (攵) vs Cản trở (女) vs Thăm hỏi (言)', [
      ['倣', 'PHỎNG', 'mô phỏng, noi theo', '模倣 (もほう) • 倣う (ならう)'],
      ['妨', 'PHƯƠNG', 'cản trở, gây hại', '妨害 (ぼうがい) • 妨げる'],
      ['放', 'PHÓNG', 'giải phóng, buông bỏ', '放棄 (ほうき) • 奔放 (ほんぽう)'],
      ['訪', 'PHỎNG', 'viếng thăm', '来訪 (らいほう)']
    ]],
    ['遮 vs 庶 vs 席 — Chắn ngang (辶+庶) vs Dân chúng/phổ thông (庶)', [
      ['遮', 'GIÀ', 'che chắn, cắt ngang lời', '遮断 (しゃだん) • 遮る (さえぎる)'],
      ['庶', 'THỨ', 'bình dân, thứ dân', '庶民 (しょみん)']
    ]],
    ['朽 vs 巧 vs 汚 — Mục nát (木+丂) vs Khéo léo (工+丂)', [
      ['朽', 'HỦ', 'mục nát, bất hủ', '不朽の名作 (ふきゅう) • 老朽化 (ろうきゅうか)'],
      ['巧', 'XẢO', 'khéo léo, tinh xảo', '巧妙 (こうみょう) • 精巧 (せいこう)']
    ]],
    ['擁 vs 曜 vs 躍 — Ôm giữ/ủng hộ vs Ngày trong tuần vs Nhảy vọt', [
      ['擁', 'UNG', 'ủng hộ, sở hữu, ôm', '擁護 (ようご) • 擁立 (ようりつ)'],
      ['躍', 'DƯỢC', 'nhảy vọt, sôi nổi', '飛躍 (ひやく) • 躍進 (やくしん)']
    ]]
  ];

  const state = {
    tab: 'homophones',
    mode: 'browse',
    search: '',
    page: 1,
    pageSize: 18,
    loadingJlen: false,
    quiz: null
  };

  let mountEl = null;
  let cachedHomophones = null;
  let cachedVisual = null;

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function kataToHira(s) {
    return String(s || '').replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  }

  function cleanReadingStrict(jp, rawReading) {
    const r = kataToHira(String(rawReading || ''))
      .replace(/[（(][^）)]*[）)]/g, '')
      .replace(/[・•\s〜～\-－\.．]/g, '')
      .trim();
    if (!r || r.length < 2 || !/^[\u3041-\u3096ー]+$/.test(r)) return '';
    const cleanJp = String(jp || '').replace(/[（(][^）)]*[）)]/g, '').replace(/[〜～\s・•]/g, '').trim();
    const trailingKanaMatch = cleanJp.match(/([\u3041-\u3096]+)$/);
    if (trailingKanaMatch && !r.endsWith(trailingKanaMatch[1])) return '';
    return r;
  }

  function normalizeJpKey(jp) {
    return String(jp || '')
      .replace(/[（(][^）)]*[）)]/g, '')
      .replace(/[〜～\s・•]/g, '')
      .replace(/する$/, '')
      .trim();
  }

  function buildHomophones() {
    if (cachedHomophones) return cachedHomophones;
    const byRead = new Map();
    const priorityRank = { N1: 4, JLEN: 3, TU: 2 };

    const addItem = (item, tag) => {
      if (!item) return;
      const jpRaw = String(item.jp || item.word || '').trim();
      const meaning = String(item.meaning || '').trim();
      if (!jpRaw || !meaning || !/[\u4e00-\u9faf]/.test(jpRaw)) return;
      const reading = cleanReadingStrict(jpRaw, item.reading);
      if (!reading) return;
      const jpKey = normalizeJpKey(jpRaw);
      if (!jpKey) return;
      if (!byRead.has(reading)) byRead.set(reading, new Map());
      const bucket = byRead.get(reading);
      const prev = bucket.get(jpKey);
      if (!prev || (priorityRank[tag] || 0) > (priorityRank[prev.tag] || 0)) {
        bucket.set(jpKey, {
          id: item.id || `homo_n1_${reading}_${jpKey}`,
          jp: jpRaw,
          jpKey,
          reading,
          hv: (item.hv && item.hv !== '-') ? String(item.hv).trim() : '',
          meaning,
          tag
        });
      }
    };

    if (typeof store !== 'undefined' && store.vocab31) {
      Object.keys(store.vocab31).forEach((b) => {
        (store.vocab31[b] || []).forEach((v) => addItem(v, 'N1'));
      });
    }
    if (window._n1JlenVocabMap && typeof window._n1JlenVocabMap === 'object') {
      Object.keys(window._n1JlenVocabMap).forEach((ch) => {
        (window._n1JlenVocabMap[ch] || []).forEach((v) => addItem(v, 'JLEN'));
      });
    }
    if (typeof store !== 'undefined' && Array.isArray(store.tuJlpt)) {
      store.tuJlpt.forEach((v) => addItem(v, 'TU'));
    }

    const groups = [];
    byRead.forEach((bucket, reading) => {
      const words = Array.from(bucket.values());
      if (words.length < 2) return;
      const uniqueKanjiSigs = new Set(words.map((w) => (w.jpKey.match(/[\u4e00-\u9faf]/g) || []).join('')));
      if (uniqueKanjiSigs.size < 2) return;
      const score = words.reduce((acc, w) => acc + (priorityRank[w.tag] || 1), 0) + (words.length >= 3 ? 5 : 0);
      groups.push({
        id: `homo_${reading}`,
        reading,
        words,
        score,
        searchBlob: `${reading} ${words.map((w) => `${w.jp} ${w.hv} ${w.meaning}`).join(' ')}`.toLowerCase()
      });
    });

    groups.sort((a, b) => b.score - a.score || a.reading.localeCompare(b.reading, 'ja'));
    if (groups.length > 0) cachedHomophones = groups;
    return groups;
  }

  function buildDiffGroups() {
    return N1_SYNONYM_DIFFS.map((d) => ({
      ...d,
      searchBlob: `${d.jp} ${d.reading} ${d.meaning} ${d.parts.map((p) => p.head + ' ' + p.body).join(' ')}`.toLowerCase()
    }));
  }

  function buildVisualGroups() {
    if (cachedVisual) return cachedVisual;
    const kanjiMap = new Map();
    if (typeof store !== 'undefined' && store.kanji31) {
      Object.keys(store.kanji31).forEach((b) => {
        (store.kanji31[b] || []).forEach((k) => {
          const ch = String(k.kanji || k.jp || '').trim();
          if (ch && !kanjiMap.has(ch)) kanjiMap.set(ch, { ...k, lesson: b });
        });
      });
    }
    cachedVisual = VISUAL_KANJI_GROUPS.map((g, idx) => {
      const title = g[0];
      const chars = g[1].map(([ch, hvFb, mFb, sampleFb]) => {
        const kData = kanjiMap.get(ch);
        return {
          id: (kData && kData.id) || `vis_n1_${idx}_${ch}`,
          char: ch,
          hv: (kData && kData.hv) || hvFb,
          meaning: (kData && kData.meaning) || mFb,
          sample: sampleFb,
          inLesson: kData ? kData.lesson : 0
        };
      });
      return {
        id: `vis_grp_${idx}`,
        title,
        chars,
        searchBlob: `${title} ${chars.map((c) => `${c.char} ${c.hv} ${c.meaning} ${c.sample}`).join(' ')}`.toLowerCase()
      };
    });
    return cachedVisual;
  }

  function getFilteredList() {
    const q = state.search.trim().toLowerCase();
    const list = state.tab === 'homophones' ? buildHomophones() : (state.tab === 'diff' ? buildDiffGroups() : buildVisualGroups());
    return q ? list.filter((g) => g.searchBlob.includes(q)) : list;
  }

  function shuffleArr(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function startQuiz(limit = 12) {
    const questions = [];
    if (state.tab === 'homophones') {
      const groups = shuffleArr(buildHomophones());
      const allWords = groups.flatMap((g) => g.words);
      for (let i = 0; i < groups.length && questions.length < limit; i++) {
        const g = groups[i];
        const target = g.words[Math.floor(Math.random() * g.words.length)];
        const pool = [target, ...g.words.filter((w) => w.jp !== target.jp)];
        let tries = 0;
        while (pool.length < 4 && tries < 60) {
          tries++;
          const cand = allWords[Math.floor(Math.random() * allWords.length)];
          if (cand && !pool.some((o) => o.jp === cand.jp)) pool.push(cand);
        }
        if (pool.length < 2) continue;
        const shuffled = shuffleArr(pool.slice(0, 4));
        questions.push({
          id: target.id,
          groupTitle: `Đồng âm N1 「${g.reading}」`,
          prompt: `Cùng đọc là 「${g.reading}」, từ N1 nào mang nghĩa: "${target.meaning}"?`,
          speakText: target.reading,
          options: shuffled.map((o) => `${o.jp}${o.hv ? ` (${o.hv})` : ''}`),
          answerIndex: shuffled.findIndex((o) => o.jp === target.jp),
          compareHtml: g.words.map((w) => `• <b>${escHtml(w.jp)}</b> (${escHtml(w.reading)}${w.hv ? ` • ${escHtml(w.hv)}` : ''}): ${escHtml(w.meaning)}`).join('<br/>'),
          explanation: g.words.map((w) => `${w.jp}: ${w.meaning}`).join(' | ')
        });
      }
    } else if (state.tab === 'visual') {
      const groups = shuffleArr(buildVisualGroups());
      const allChars = groups.flatMap((g) => g.chars);
      for (let i = 0; i < groups.length && questions.length < limit; i++) {
        const g = groups[i];
        const target = g.chars[Math.floor(Math.random() * g.chars.length)];
        const pool = [target, ...g.chars.filter((c) => c.char !== target.char)];
        let tries = 0;
        while (pool.length < 4 && tries < 50) {
          tries++;
          const cand = allChars[Math.floor(Math.random() * allChars.length)];
          if (cand && !pool.some((o) => o.char === cand.char)) pool.push(cand);
        }
        const shuffled = shuffleArr(pool.slice(0, 4));
        questions.push({
          id: target.id,
          groupTitle: `Kanji gần nét N1: ${g.chars.map((c) => c.char).join('・')}`,
          prompt: `Chữ Kanji nào mang âm Hán Việt 「${target.hv}」 — nghĩa là "${target.meaning}"?`,
          speakText: target.sample.split(' ')[0] || target.char,
          options: shuffled.map((o) => o.char),
          answerIndex: shuffled.findIndex((o) => o.char === target.char),
          compareHtml: g.chars.map((c) => `• <b>${escHtml(c.char)}</b> (${escHtml(c.hv)}): ${escHtml(c.meaning)} — <i>${escHtml(c.sample)}</i>`).join('<br/>'),
          explanation: g.chars.map((c) => `${c.char} (${c.hv}): ${c.meaning}`).join(' | ')
        });
      }
    } else {
      const diffs = shuffleArr(buildDiffGroups());
      const allParts = diffs.flatMap((d) => d.parts.map((p) => ({ head: p.head.split('（')[0], fullHead: p.head, body: p.body, parent: d })));
      for (let i = 0; i < allParts.length && questions.length < limit; i++) {
        const target = allParts[i];
        const siblings = target.parent.parts.map((p) => ({ head: p.head.split('（')[0], fullHead: p.head, body: p.body })).filter((x) => x.head !== target.head);
        const pool = [target, ...siblings];
        let tries = 0;
        while (pool.length < 4 && tries < 60) {
          tries++;
          const cand = allParts[Math.floor(Math.random() * allParts.length)];
          if (cand && !pool.some((o) => o.head === cand.head)) pool.push(cand);
        }
        const shuffled = shuffleArr(pool.slice(0, 4));
        questions.push({
          id: `${target.parent.id}_${target.head}`,
          groupTitle: `Phân biệt cận nghĩa N1 • ${target.parent.jp}`,
          prompt: `Từ N1 nào phù hợp với sắc thái sử dụng sau: "${target.body}"?`,
          speakText: target.head,
          options: shuffled.map((o) => o.fullHead),
          answerIndex: shuffled.findIndex((o) => o.head === target.head),
          compareHtml: target.parent.parts.map((p) => `• <b>${escHtml(p.head)}</b>: ${escHtml(p.body)}`).join('<br/>'),
          explanation: `${target.fullHead}: ${target.body}`
        });
      }
    }
    if (!questions.length) return;
    state.mode = 'quiz';
    state.quiz = { questions, idx: 0, answers: {}, finished: false };
    render();
  }

  function answerQuiz(oi) {
    const qz = state.quiz;
    if (!qz || qz.finished) return;
    const q = qz.questions[qz.idx];
    if (!q || typeof qz.answers[qz.idx] !== 'undefined') return;
    qz.answers[qz.idx] = oi;
    const ok = oi === q.answerIndex;
    if (typeof recordSrsQuizOutcome === 'function') { try { recordSrsQuizOutcome(q.id, ok); } catch (_) {} }
    if (typeof recordQuizMetric === 'function') { try { recordQuizMetric(ok, 'vocab'); } catch (_) {} }
    if (!ok && typeof recordMistake === 'function') {
      try { recordMistake({ id: q.id, prompt: q.prompt, options: q.options, answerIndex: q.answerIndex, explanation: q.explanation, qType: 'confusable' }, '2.6 Từ dễ nhầm N1', 'drill'); } catch (_) {}
    }
    render();
  }

  function render() {
    if (!mountEl) return;
    const homoCnt = buildHomophones().length;
    const diffCnt = N1_SYNONYM_DIFFS.length;
    const visCnt = buildVisualGroups().length;

    if (state.mode === 'quiz' && state.quiz) {
      const qz = state.quiz;
      const total = qz.questions.length;
      const okCnt = qz.questions.reduce((s, q, i) => s + (qz.answers[i] === q.answerIndex ? 1 : 0), 0);
      if (qz.finished) {
        mountEl.innerHTML = `
          <div class="bento-card p-6 text-center space-y-4">
            <div class="text-4xl">🏆</div>
            <h3 class="text-xl font-black">Hoàn thành Luyện bẫy Từ dễ nhầm N1!</h3>
            <div class="text-3xl font-black text-[#354B1D] dark:text-emerald-400">${okCnt}/${total} câu (${Math.round((okCnt / total) * 100)}%)</div>
            <div class="flex justify-center gap-2">
              <button type="button" onclick="window.ConfusableWords.startQuiz(12)" class="pill-btn px-5 py-2 text-xs font-extrabold forest-pill-btn">⚡ Lượt 12 câu mới</button>
              <button type="button" onclick="window.ConfusableWords.exitQuiz()" class="pill-btn px-5 py-2 text-xs font-extrabold bg-white border border-[#445E27]/20">← Về bảng đối chiếu</button>
            </div>
          </div>`;
        return;
      }
      const q = qz.questions[qz.idx];
      const picked = qz.answers[qz.idx];
      const ans = typeof picked !== 'undefined';
      mountEl.innerHTML = `
        <div class="bento-card p-5 space-y-4">
          <div class="flex items-center justify-between pb-2 border-b border-[#445E27]/15">
            <button type="button" onclick="window.ConfusableWords.exitQuiz()" class="pill-btn px-3 py-1.5 text-xs font-extrabold bg-white border border-[#445E27]/20">← Thoát</button>
            <span class="text-xs font-black">Câu ${qz.idx + 1}/${total} • Đúng ${okCnt}</span>
          </div>
          <div class="rounded-2xl p-4 bg-[#EEF1DC]/60 dark:bg-white/5 border border-[#445E27]/15 text-base font-extrabold">${escHtml(q.prompt)}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${q.options.map((opt, oi) => {
              let cls = 'bg-white dark:bg-white/5 border-[#445E27]/20';
              if (ans) {
                if (oi === q.answerIndex) cls = 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400/50';
                else if (oi === picked) cls = 'bg-rose-100 border-rose-500 text-rose-950';
                else cls = 'opacity-60';
              }
              return `<button type="button" ${ans ? 'disabled' : ''} onclick="window.ConfusableWords.answer(${oi})" class="text-left p-3.5 rounded-2xl border-2 font-extrabold jp-font ${cls}">${oi + 1}) ${escHtml(opt)}</button>`;
            }).join('')}
          </div>
          ${ans ? `
            <div class="rounded-2xl p-4 border ${picked === q.answerIndex ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'} space-y-2 text-xs">
              <div class="font-black text-sm">${picked === q.answerIndex ? '✅ Chính xác! (+FSRS-6)' : '❌ Đã lưu vào Sổ tay Câu Hay Sai.'}</div>
              <div>${q.compareHtml}</div>
              <div class="flex justify-end"><button type="button" onclick="window.ConfusableWords.nextQuiz()" class="pill-btn px-5 py-2 text-xs font-extrabold forest-pill-btn">${qz.idx + 1 < total ? 'Câu tiếp →' : 'Kết quả →'}</button></div>
            </div>` : ''}
        </div>`;
      return;
    }

    const list = getFilteredList();
    const totalPages = Math.max(1, Math.ceil(list.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const pageItems = list.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);

    let cardsHtml = '';
    if (state.tab === 'homophones') {
      cardsHtml = `<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">${pageItems.map((g) => `
        <article class="bento-card p-4 space-y-2.5">
          <div class="flex items-center justify-between pb-2 border-b border-[#445E27]/12">
            <span class="px-3 py-1 rounded-full bg-[#354B1D] text-white text-sm font-black jp-font">${escHtml(g.reading)}</span>
            <button type="button" onclick="if(typeof speakJapanese==='function') speakJapanese('${escHtml(g.reading)}')" class="px-2.5 py-1 rounded-full bg-[#EEF1DC] text-[#283A18] text-xs font-extrabold">🔊 Nghe</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${g.words.map((w) => `
              <div class="rounded-xl p-2.5 bg-[#F9FAF2] dark:bg-white/5 border border-[#445E27]/15 space-y-0.5">
                <div class="flex items-center justify-between"><span class="text-lg font-black jp-font">${escHtml(w.jp)}</span><span class="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-950 font-black">${escHtml(w.tag)}</span></div>
                ${w.hv ? `<div class="text-[10px] font-extrabold text-amber-800 dark:text-amber-300">${escHtml(w.hv)}</div>` : ''}
                <div class="text-xs font-semibold leading-snug">${escHtml(w.meaning)}</div>
              </div>
            `).join('')}
          </div>
        </article>`).join('')}</div>`;
    } else if (state.tab === 'diff') {
      cardsHtml = `<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">${pageItems.map((d) => `
        <article class="bento-card p-4 space-y-2.5">
          <div class="flex items-start justify-between gap-2 pb-2 border-b border-[#445E27]/12">
            <div>
              <div class="flex items-center gap-2 flex-wrap"><span class="text-lg font-black jp-font">${escHtml(d.jp)}</span><span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[10px] font-black">${escHtml(d.tag)}</span></div>
              <div class="text-xs font-bold text-[#445E27] dark:text-emerald-300">${escHtml(d.reading)} — ${escHtml(d.meaning)}</div>
            </div>
            <button type="button" onclick="if(typeof speakJapanese==='function') speakJapanese('${escHtml(d.jp.split(' vs ')[0])}')" class="px-2.5 py-1 rounded-full bg-[#EEF1DC] text-xs font-extrabold">🔊</button>
          </div>
          <div class="rounded-xl p-3 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300/40 space-y-1.5 text-xs">
            ${d.parts.map((p) => `<div><b class="jp-font text-[#354B1D] dark:text-emerald-300">${escHtml(p.head)}:</b> ${escHtml(p.body)}</div>`).join('')}
          </div>
          <div class="text-xs opacity-85 space-y-0.5"><div class="font-bold jp-font">💬 ${escHtml(d.example)}</div><div>🇻🇳 ${escHtml(d.exampleVi)}</div></div>
        </article>`).join('')}</div>`;
    } else {
      cardsHtml = `<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">${pageItems.map((g) => `
        <article class="bento-card p-4 space-y-2.5">
          <div class="text-xs font-black text-[#354B1D] dark:text-emerald-300 pb-1.5 border-b border-[#445E27]/12">${escHtml(g.title)}</div>
          <div class="grid grid-cols-2 gap-2">
            ${g.chars.map((c) => `
              <div class="rounded-xl p-2.5 bg-[#F9FAF2] dark:bg-white/5 border border-[#445E27]/15 flex items-start gap-2.5">
                <button type="button" onclick="if(typeof speakJapanese==='function') speakJapanese('${escHtml(c.sample.split(' ')[0] || c.char)}')" class="w-11 h-11 rounded-xl bg-[#354B1D] text-white text-2xl font-black jp-font shrink-0">${escHtml(c.char)}</button>
                <div class="min-w-0 flex-1 text-xs space-y-0.5">
                  <div class="font-black text-amber-800 dark:text-amber-300">${escHtml(c.hv)}${c.inLesson ? ` • B${c.inLesson}` : ''}</div>
                  <div class="font-bold leading-snug">${escHtml(c.meaning)}</div>
                  <div class="text-[11px] opacity-75 truncate jp-font">${escHtml(c.sample)}</div>
                </div>
              </div>`).join('')}
          </div>
        </article>`).join('')}</div>`;
    }

    mountEl.innerHTML = `
      <div class="space-y-4">
        <div class="bento-card p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D] text-[10px] font-black uppercase">2.6 • CHỐNG BẪY MOJIGOI JLPT N1</span>
              <h2 class="text-xl font-black mt-1">Bản Đồ Từ Dễ Nhầm, Đồng Âm &amp; Cận Nghĩa Cao Cấp N1</h2>
            </div>
            <button type="button" onclick="window.ConfusableWords.startQuiz(12)" class="pill-btn px-4 py-2 text-xs font-extrabold forest-pill-btn">⚡ Trắc nghiệm bẫy N1 (12 câu)</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button type="button" onclick="window.ConfusableWords.setTab('homophones')" class="px-3.5 py-2.5 rounded-2xl text-left border ${state.tab === 'homophones' ? 'bg-[#354B1D] text-white border-[#354B1D]' : 'bg-white dark:bg-white/5 border-[#445E27]/20'}"><div class="text-xs font-black">🔊 Đồng âm khác chữ N1</div><div class="text-[11px] opacity-80">${state.loadingJlen ? 'Đang quét 7.302 từ Jlen...' : `${homoCnt} nhóm đồng âm`}</div></button>
            <button type="button" onclick="window.ConfusableWords.setTab('diff')" class="px-3.5 py-2.5 rounded-2xl text-left border ${state.tab === 'diff' ? 'bg-[#354B1D] text-white border-[#354B1D]' : 'bg-white dark:bg-white/5 border-[#445E27]/20'}"><div class="text-xs font-black">⚖️ Cận nghĩa N1 【使い分け】</div><div class="text-[11px] opacity-80">${diffCnt} cặp học thuật hay bẫy</div></button>
            <button type="button" onclick="window.ConfusableWords.setTab('visual')" class="px-3.5 py-2.5 rounded-2xl text-left border ${state.tab === 'visual' ? 'bg-[#354B1D] text-white border-[#354B1D]' : 'bg-white dark:bg-white/5 border-[#445E27]/20'}"><div class="text-xs font-black">👁️ Kanji gần nét N1</div><div class="text-[11px] opacity-80">${visCnt} nhóm dễ nhìn nhầm</div></button>
          </div>
          <input type="search" value="${escHtml(state.search)}" oninput="window.ConfusableWords.setSearch(this.value)" placeholder="Tìm nhanh Kanji, Hiragana, Hán Việt hoặc nghĩa..." class="w-full px-3.5 py-2 rounded-xl text-xs border border-[#445E27]/25 bg-white dark:bg-white/10" />
        </div>
        ${cardsHtml}
        ${totalPages > 1 ? `<div class="flex items-center justify-center gap-2 pt-2"><button type="button" ${state.page <= 1 ? 'disabled' : ''} onclick="window.ConfusableWords.setPage(${state.page - 1})" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold bg-white border disabled:opacity-40">← Trước</button><span class="text-xs font-extrabold">Trang ${state.page}/${totalPages} (${list.length} nhóm)</span><button type="button" ${state.page >= totalPages ? 'disabled' : ''} onclick="window.ConfusableWords.setPage(${state.page + 1})" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold bg-white border disabled:opacity-40">Sau →</button></div>` : ''}
      </div>
    `;
  }

  window.ConfusableWords = {
    async mount(el) {
      mountEl = el;
      state.mode = 'browse';
      render();
      if (!window._n1JlenVocabMap && typeof window.ensureN1JlenVocabLoaded === 'function') {
        state.loadingJlen = true;
        render();
        try { await window.ensureN1JlenVocabLoaded(); cachedHomophones = null; } catch (_) {}
        state.loadingJlen = false;
        render();
      }
    },
    unmount() { mountEl = null; },
    setTab(t) { state.tab = t; state.mode = 'browse'; state.page = 1; render(); },
    setSearch(q) { state.search = String(q || ''); state.page = 1; render(); },
    setPage(p) { state.page = Math.max(1, Number(p) || 1); render(); },
    startQuiz,
    answer: answerQuiz,
    nextQuiz() { if (!state.quiz) return; if (state.quiz.idx + 1 < state.quiz.questions.length) state.quiz.idx++; else state.quiz.finished = true; render(); },
    exitQuiz() { state.mode = 'browse'; state.quiz = null; render(); }
  };
})();
