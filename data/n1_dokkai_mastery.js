/* ============================================================================
 * 2.5 CHUYÊN ĐỀ ĐỌC HIỂU TRIẾT HỌC, BÌNH LUẬN TRỪU TƯỢNG & SO SÁNH A/B — JLPT N1
 * - Giải quyết tử huyệt lớn nhất của đề JLPT N1: 評論文 (Bình luận triết học/xã hội),
 *   随筆 (Tùy bút ẩn dụ), 統合理解 (Đọc so sánh 2 quan điểm A & B), 情報検索 (Tra cứu điều kiện phức)
 * - 6 Chiến thuật bẻ khóa cấu trúc câu phức & nhị nguyên N1 + 10 Bài đọc thực chiến chuẩn N1
 * - Tích hợp Chạm tra từ tại chỗ, Bản dịch song ngữ, Phân tích bẫy loại trừ & FSRS-6
 * - Cung cấp kho bài Đọc hiểu chuẩn N1 cho 4.7 Phòng Thi Chuẩn JLPT N1 (100/180 điểm)
 * ============================================================================ */
(function () {
  'use strict';

  const STRATEGIES = [
    {
      badge: 'CHIẾN THUẬT 1 • NHỊ NGUYÊN ĐỐI LẬP',
      title: 'Nhận diện trục đối lập 二項対立 (A vs B) ngay trong 3 dòng đầu',
      summary: '80% bài bình luận N1 (評論文) xoay quanh sự đối lập giữa Quan niệm thông thường (一般論・通念) và Quan điểm riêng của tác giả (筆者の主張).',
      tips: [
        'Dấu hiệu dẫn nhập quan niệm cũ (sẽ bị tác giả phản biện): 「一般に〜と考えられがちだ」「従来〜とされてきた」「一見〜のように思える」「たしかに〜という側面は否定できない」.',
        'Dấu hiệu chuyển sang luận điểm thật của tác giả: 「しかしながら」「だが、果たしてそうだろうか」「むしろ」「見落としてはならないのは〜だ」.',
        'Các cặp đối lập kinh điển N1: 近代科学 (khoa học cận đại) ↔ 身体的感覚 (cảm thức cơ thể); 効率・合理性 (hiệu suất) ↔ 余白・無駄 (khoảng trống/vô dụng hữu ích); 普遍 (phổ quát) ↔ 固有・特殊 (đặc thù).'
      ]
    },
    {
      badge: 'CHIẾN THUẬT 2 • CÂU CHỐT ĐỔI LỜI',
      title: 'Bắt tín hiệu "Đổi cách diễn đạt" (言い換え) — Đáp án đúng luôn là câu Paraphrase',
      summary: 'Đáp án đúng của JLPT N1 hiếm khi chép nguyên văn câu trong bài mà luôn viết lại bằng từ Hán tự đồng nghĩa trừu tượng hơn.',
      tips: [
        'Tập trung tuyệt đối vào câu đứng ngay sau: 「つまり」「すなわち」「言い換えれば」「換言すれば」「要するに」.',
        'Các đuôi câu khẳng định tuyệt đối của tác giả: 「〜にほかならない」(chẳng gì khác chính là...), 「〜てやまない」, 「〜ざるを得ない」, 「〜べきではなかろうか」(câu hỏi tu từ = khẳng định mạnh!).'
      ]
    },
    {
      badge: 'CHIẾN THUẬT 3 • PHỦ ĐỊNH KÉP & NHƯỢNG BỘ',
      title: 'Giải mã ma trận Phủ định kép & Nhượng bộ một phần của N1',
      summary: 'Thí sinh N1 mất điểm nhiều nhất khi gặp câu dài 4 dòng chứa 2–3 lớp phủ định lồng nhau.',
      tips: [
        '「〜ないわけではない / 〜ないこともない」 = Có một phần nhỏ, KHÔNG phải phủ định hoàn toàn.',
        '「〜からといって、必ずしも〜とは限らない」 = Không thể vội quy chụp từ nguyên nhân A sang kết quả B (phủ định tính tất yếu, không phủ định 100%).',
        '「AなくしてBはない / AなしにはBは成り立たない」 = A là điều kiện tiên quyết bắt buộc để có B.'
      ]
    },
    {
      badge: 'CHIẾN THUẬT 4 • ĐỌC SO SÁNH A & B (MONDAI 11)',
      title: 'Công thức kẻ bảng 2×2 xử lý bài 統合理解 (So sánh văn bản A và B) trong 4 phút',
      summary: 'Mondai 11 luôn hỏi: Điểm chung của A & B? Thái độ khác nhau của A và B trước cùng một hiện tượng?',
      tips: [
        'Bước 1: Đọc câu hỏi trước để biết cần soi "Điểm giống" hay "Cách giải quyết khác".',
        'Bước 2: Chốt đúng 2 thông số cho mỗi bài: [Đối tượng X tốt hay xấu?] + [Giải pháp/Nguyên nhân chính là gì?].',
        'Bẫy kinh điển: A nói tới chi tiết X nhưng B hoàn toàn KHÔNG nhắc tới X → Loại ngay mọi đáp án gán ghép「AもBもXと述べている」!'
      ]
    }
  ];

  const PASSAGES = [
    {
      id: 'n1_dok_01',
      mondai: 'Mondai 8 • Đoạn văn ngắn (短文 — Triết học Ngôn ngữ)',
      level: 'N1 Chuẩn',
      title: 'Ngôn ngữ không chỉ là tấm gương phản chiếu thực tại',
      jp: '私たちは普段、言葉というものを、すでにそこに存在している事物や感情に後から貼り付ける「ラベル」のようなものだと考えがちである。しかし、ある感情に固有の名前が与えられることで初めて、私たちはその曖昧な心の揺れを輪郭のある経験として自覚できるようになるのではないだろうか。すなわち、言葉は現実を単に写し取る鏡ではなく、混沌とした世界を切り分け、私たちの認識そのものを形作る枠組みにほかならないのである。',
      vi: 'Thông thường, chúng ta hay nghĩ ngôn ngữ giống như những "chiếc nhãn" dán lên sự vật hay cảm xúc vốn đã tồn tại sẵn ở đó từ trước. Thế nhưng, chẳng phải chỉ khi một cảm xúc được đặt cho một cái tên riêng, ta mới có thể tự nhận thức được dao động mơ hồ ấy trong tâm trí như một trải nghiệm có đường nét rõ ràng hay sao? Nói cách khác, ngôn ngữ không đơn thuần là tấm gương sao chép thực tại, mà chẳng gì khác chính là khung cấu trúc phân tách thế giới hỗn độn và định hình chính nhận thức của chúng ta.',
      vocabNotes: '輪郭（りんかく）: đường nét, viền ngoài • 混沌（こんとん）: hỗn độn • 〜にほかならない: chẳng gì khác chính là...',
      prompt: '筆者の考えによると、言葉とはどのようなものか。',
      questionVi: 'Theo quan điểm của tác giả, ngôn ngữ là thứ như thế nào?',
      options: [
        '既存の事物や感情を正確に記録し、他者に伝達するための便利な記号である。',
        '曖昧な事象に境界を与え、人間が世界を認識する仕組みそのものを形成するものである。',
        '人間の複雑な感情を単純化してしまうため、本来の経験を損なう恐れがあるものである。',
        '現実の世界が変化するのに伴って、後から受動的に作られていく鏡のようなものである。'
      ],
      answerIndex: 1,
      explanation: 'Tác giả bác bỏ quan niệm thông thường ("nhãn dán sau / tấm gương sao chép") và chốt sau 「すなわち」: ngôn ngữ phân tách thế giới hỗn độn (混沌とした世界を切り分け = 曖昧な事象に境界を与え) và định hình chính nhận thức của con người (認識そのものを形作る).'
    },
    {
      id: 'n1_dok_02',
      mondai: 'Mondai 8 • Đoạn văn ngắn (短文 — Xã hội & Công nghệ)',
      level: 'N1 Chuẩn',
      title: 'Nghịch lý của sự tiện lợi và năng lực chịu đựng bất định',
      jp: '情報技術の発展により、検索一つで最適解や最短経路が瞬時に手に入る現代において、私たちは「迷う時間」を極力排除することを進歩と見なしてきた。だが、偶然の出会いや予期せぬ発見というものは、往々にして回り道や試行錯誤の過程にこそ潜んでいる。効率化の果てに不確実性を徹底的に取り除いた社会は、一見快適ではあるものの、想定外の事態に直面した際の人間のしなやかな対応力を静かに奪いつつあるように思えてならない。',
      vi: 'Nhờ sự phát triển của công nghệ thông tin, trong thời đại mà chỉ một cú tìm kiếm là có ngay đáp án tối ưu hay lộ trình ngắn nhất, chúng ta vốn coi việc loại bỏ tối đa "thời gian phân vân" là sự tiến bộ. Thế nhưng, những cuộc gặp gỡ tình cờ hay phát hiện bất ngờ thường lại ẩn giấu ngay trong quá trình đi đường vòng và thử–sai. Một xã hội triệt tiêu hoàn toàn tính bất định ở tận cùng của sự tối ưu hóa tuy thoạt nhìn rất thoải mái, nhưng tôi không khỏi cảm thấy nó đang âm thầm tước đi năng lực ứng phó linh hoạt của con người khi đối mặt với tình huống ngoài dự kiến.',
      vocabNotes: '極力（きょくりょく）: hết mức có thể • 往々にして（おうおうにして）: thường hay • 試行錯誤（しこうさくご）: thử và sai • 〜てならない: không khỏi cảm thấy...',
      prompt: '現代社会に対する筆者の懸念は何か。',
      questionVi: 'Nỗi lo ngại của tác giả đối với xã hội hiện đại là gì?',
      options: [
        '情報技術が複雑になりすぎて、誰もが最適解を見つけられなくなっていること。',
        '無駄や不確実性を排除しすぎた結果、予想外の状況に対応する力が弱まっていること。',
        '回り道や試行錯誤を重視するあまり、社会全体の効率が低下していること。',
        '検索技術への依存によって、人々の間で偶然の出会いが増えすぎていること。'
      ],
      answerIndex: 1,
      explanation: 'Câu cuối dùng 「〜ように思えてならない」 để nêu mối lo chính: do triệt tiêu tính bất định vì chạy theo hiệu suất, con người dần đánh mất năng lực ứng phó linh hoạt trước tình huống bất ngờ (想定外の事態に直面した際の対応力を奪いつつある).'
    },
    {
      id: 'n1_dok_03',
      mondai: 'Mondai 8 • Đoạn văn ngắn (短文 — Nghệ thuật & Thẩm mỹ)',
      level: 'N1 Khó',
      title: 'Giá trị của "Khoảng trống" (余白) trong truyền thông hiện đại',
      jp: '近年の表現物は、受け手に誤解の余地を与えまいとするかのように、すべてを言葉や映像で説明し尽くそうとする傾向が顕著である。しかし、優れた芸術作品が時代を超えて人々を惹きつけるのは、語り尽くされない「余白」が鑑賞者の想像力を呼び覚ますからにほかならない。作り手が意味を完結させてしまえば、受け手は単なる消費者に留まり、作品と対話する喜びを失ってしまうのである。',
      vi: 'Các tác phẩm biểu đạt những năm gần đây có xu hướng rất rõ rệt là cố giải thích cạn kiệt mọi thứ bằng lời lẽ hay hình ảnh, cứ như thể sợ để lại bất kỳ kẽ hở hiểu lầm nào cho người tiếp nhận. Thế nhưng, sở dĩ một tác phẩm nghệ thuật xuất sắc thu hút con người vượt thời gian chẳng gì khác chính là nhờ "khoảng trống" chưa nói hết đã đánh thức trí tưởng tượng của người thưởng thức. Nếu người sáng tạo khép kín hoàn toàn ý nghĩa, người tiếp nhận sẽ chỉ dừng lại ở vai trò kẻ tiêu dùng đơn thuần và đánh mất niềm vui đối thoại với tác phẩm.',
      vocabNotes: '顕著（けんちょ）: rõ rệt, nổi bật • 余白（よはく）: khoảng trắng, khoảng trống • 鑑賞者（かんしょうしゃ）: người thưởng thức nghệ thuật',
      prompt: '表現における「余白」について、筆者はどのように述べているか。',
      questionVi: 'Tác giả nhận định thế nào về "khoảng trống" trong nghệ thuật biểu đạt?',
      options: [
        '受け手の誤解を招きやすいため、現代の作品では極力減らすべきだ。',
        '受け手の想像力を刺激し、作品との主体的な関わりを生む源泉になる。',
        '作り手の技術不足を補い、作品を難解に見せるための工夫である。',
        '言葉や映像で説明し尽くした後にのみ生まれる、完成された意味である。'
      ],
      answerIndex: 1,
      explanation: '「余白が鑑賞者の想像力を呼び覚ます」+ ngược lại nếu không có khoảng trống thì mất đi việc "đối thoại chủ động với tác phẩm" (作品と対話する喜び) → Đáp án 2 khớp hoàn toàn.'
    },
    {
      id: 'n1_dok_04',
      mondai: 'Mondai 8 • Đoạn văn ngắn (短文 — Tâm lý học Nhận thức)',
      level: 'N1 Chuẩn',
      title: 'Ảo giác về tính khách quan của ký ức',
      jp: '人間の記憶は、過去の出来事をそのまま保存するビデオカメラの記録のようなものだと誤解されやすい。ところが実際には、思い出すという行為そのものが、現在の自分の価値観や感情に基づいて過去の断片を再構成する創造的な営みなのである。したがって、私たちが「ありのままの過去」だと信じている記憶も、無意識のうちに現在の自分を正当化するよう書き換えられている可能性を否定できない。',
      vi: 'Ký ức con người rất dễ bị hiểu lầm là bản ghi máy quay lưu giữ nguyên xi sự kiện quá khứ. Thế nhưng trên thực tế, bản thân hành vi nhớ lại chính là một hoạt động mang tính kiến tạo: lắp ghép lại các mảnh vỡ quá khứ dựa trên hệ giá trị và cảm xúc của bản thân ở hiện tại. Do đó, ngay cả ký ức mà ta tin là "quá khứ đúng như nó vốn có" cũng không thể phủ nhận khả năng đã bị viết lại một cách vô thức nhằm hợp thức hóa cái tôi hiện tại.',
      vocabNotes: '断片（だんぺん）: mảnh vỡ • 再構成（さいこうせい）: tái cấu trúc • 営み（いとなみ）: hoạt động • 正当化（せいとうか）: hợp thức hóa, biện minh',
      prompt: '人間の記憶に関する筆者の説明として最も適切なものはどれか。',
      questionVi: 'Giải thích nào phù hợp nhất với quan điểm của tác giả về ký ức con người?',
      options: [
        '過去の出来事を正確に保存しているが、時間の経過とともに少しずつ消えていく。',
        '思い出すたびに現在の視点から組み立て直されるため、変化しうるものである。',
        '意識的に努力すれば、現在の感情を排して過去をありのままに再現できる。',
        '自分を正当化したいという強い意図がある場合に限って、内容が書き換えられる。'
      ],
      answerIndex: 1,
      explanation: 'Bẫy ở câu 4 là 「強い意図がある場合に限って」(chỉ giới hạn khi có ý đồ mạnh) trái với 「無意識のうちに」(trong vô thức) trong bài. Đáp án 2 diễn đạt chuẩn 「現在の視点から組み立て直される」=「現在の価値観に基づいて再構成する」.'
    },
    {
      id: 'n1_dok_05',
      mondai: 'Mondai 9 • Trung văn (中文 — Triết học Khoa học)',
      level: 'N1 Khó',
      title: 'Giới hạn của chuyên môn hóa và tầm nhìn tổng thể',
      jp: '近代以降の学問は、複雑な自然や社会の現象を細かく分割し、それぞれの領域を専門家が深く掘り下げることで飛躍的な成果を上げてきた。細分化された知識の蓄積なくして、今日の医療や工学の発展はあり得なかっただろう。\n\nしかしその一方で、専門の壁が高くなるにつれ、隣り合う分野との対話が失われ、問題全体を見渡す視点が欠落するという弊害も生じている。たとえば環境問題や少子高齢化といった現代の課題は、経済・倫理・技術が複雑に絡み合っており、単一の専門知だけでは到底太刀打ちできない。今求められているのは、自らの専門に閉じこもることではなく、異分野の知見を架橋し、全体像を再統合する知のあり方なのである。',
      vi: 'Học thuật từ thời cận đại trở đi đã đạt những thành tựu vượt bậc bằng cách chia nhỏ các hiện tượng tự nhiên và xã hội phức tạp để các chuyên gia đào sâu từng lĩnh vực. Không có sự tích lũy tri thức chuyên biệt hóa ấy thì không thể có sự phát triển của y học hay kỹ thuật ngày nay.\n\nThế nhưng mặt khác, khi bức tường chuyên môn càng cao, đối thoại giữa các ngành lân cận mất đi, sinh ra hệ lụy thiếu vắng tầm nhìn bao quát toàn bộ vấn đề. Chẳng hạn các bài toán hiện đại như môi trường hay già hóa dân số có kinh tế, đạo đức và công nghệ đan cài phức tạp, chỉ một tri thức đơn ngành hoàn toàn không thể đương đầu nổi. Điều cần thiết lúc này không phải là khép mình trong chuyên môn riêng, mà là một phương thức tri thức biết bắc cầu nối tri thức liên ngành và tái hợp nhất bức tranh tổng thể.',
      vocabNotes: '飛躍的（ひやくてき）: vượt bậc • 弊害（へいがい）: tệ hại, hệ lụy • 太刀打ちできない（たちうちできない）: không thể địch lại/xử lý nổi • 架橋（かきょう）: bắc cầu',
      prompt: '現代の学問に対する筆者の主張として最も適切なものはどれか。',
      questionVi: 'Luận điểm phù hợp nhất của tác giả đối với học thuật hiện đại là gì?',
      options: [
        '専門化による弊害が大きいため、細分化された研究を直ちにやめるべきだ。',
        '各分野の専門知を深めること以上に、異なる分野の知識をつなぎ全体を見る姿勢が必要だ。',
        '環境問題などの現代の課題は、まず経済と技術の専門家が中心となって解決すべきだ。',
        '近代以降の学問の手法をそのまま踏襲すれば、複雑な社会課題もいずれ解決できる。'
      ],
      answerIndex: 1,
      explanation: 'Tác giả ghi nhận công lao của chuyên môn hóa ở đoạn 1 (nên loại câu 1 cực đoan "dừng ngay lập tức"), rồi chốt ở câu cuối đoạn 2: 「異分野の知見を架橋し、全体像を再統合する知のあり方」→ kết nối tri thức khác lĩnh vực và nhìn tổng thể.'
    },
    {
      id: 'n1_dok_06',
      mondai: 'Mondai 9 • Trung văn (中文 — Văn hóa & Giao tiếp)',
      level: 'N1 Chuẩn',
      title: 'Sự đồng cảm dễ dãi và tôn trọng "cái không thể hiểu hết"',
      jp: '他者とのコミュニケーションにおいて、「共感」は常に美徳として語られる。相手の痛みに寄り添い、「あなたの気持ちはよくわかる」と伝えることが善意の証だと考えられているからだ。\n\nだが、自分とは異なる背景や経験を持つ他者を、そう簡単に「わかった」と言い切ってしまってよいのだろうか。安易な共感は、時として相手固有の苦しみや異質さを自分の理解できる範囲に押し込め、見えなくさせてしまう危うさを孕んでいる。真に他者を尊重するとは、すべてを理解した気になることではなく、「自分には完全には理解し得ない部分がある」という事実を謙虚に受け止めた上で、なお相手と向き合い続けることではないだろうか。',
      vi: 'Trong giao tiếp với người khác, "sự đồng cảm" luôn được ca ngợi như một mỹ đức. Bởi người ta cho rằng ở bên nỗi đau của đối phương và nói "Tôi rất hiểu cảm giác của bạn" là minh chứng của thiện ý.\n\nThế nhưng, với một người khác có bối cảnh và trải nghiệm khác hẳn mình, liệu ta có được phép dễ dàng khẳng định chắc nịch là "tôi đã hiểu" hay không? Sự đồng cảm dễ dãi đôi khi tiềm ẩn nguy cơ ép buộc nỗi đau đặc thù và sự khác biệt của đối phương vào trong khuôn khổ hiểu biết của bản thân, làm nó trở nên vô hình. Tôn trọng người khác thực sự chẳng phải là không ảo tưởng rằng mình đã hiểu tất cả, mà là khiêm nhường chấp nhận sự thật "có những phần mình không thể hiểu trọn vẹn", rồi dù vậy vẫn tiếp tục đối diện chân thành với họ hay sao?',
      vocabNotes: '安易（あんい）: dễ dãi, hời hợt • 孕む（はらむ）: tiềm ẩn, mang trong mình • 謙虚（けんきょ）: khiêm nhường',
      prompt: '他者との関わり方について、筆者はどのように考えているか。',
      questionVi: 'Tác giả suy nghĩ như thế nào về cách ứng xử với người khác?',
      options: [
        '他者の苦しみは到底理解できないため、無理に関わろうとせず距離を置くべきだ。',
        '相手の経験を自分の経験に置き換えて、できる限り早く共感を示すことが大切だ。',
        '完全には理解できない部分があることを認めつつ、誠実に相手と関わり続けるべきだ。',
        '言葉で「わかる」と伝えることさえ控えれば、相手の異質さを自然に理解できる。'
      ],
      answerIndex: 2,
      explanation: 'Câu hỏi tu từ cuối bài 「〜を受け止めた上で、なお相手と向き合い続けることではないだろうか」 chính là luận điểm cốt lõi: thừa nhận giới hạn không thể hiểu hết nhưng vẫn kiên trì đối diện chân thành (loại câu 1 vì câu 1 khuyên "giữ khoảng cách không quan hệ").'
    },
    {
      id: 'n1_dok_07',
      mondai: 'Mondai 11 • Đọc so sánh A & B (統合理解 — Quy hoạch Đô thị)',
      level: 'N1 Thực chiến',
      title: 'So sánh Quan điểm A & B về Bảo tồn Khu phố Cổ',
      jp: '【文章A】\n歴史的な街並みを保存する際、建物の外観だけを昔通りに維持し、内部を観光客向けの土産物店やカフェに改装する事例が相次いでいる。確かに観光収入は増えるものの、そこに暮らしていた住民が離れてしまえば、街は単なる「テーマパーク」と化してしまう。生活者の営みと切り離された保存は、文化の本質を見失っていると言わざるを得ない。\n\n【文章B】\n古い街並みを次世代へ継承するには、多額の維持費が不可欠である。自治体や住民の負担だけでそれを賄うのは現実的ではなく、観光資源として活用し外部から資金を呼び込む取り組みは積極的に評価されるべきだ。ただし、観光客の急増による騒音や混雑が住民の暮らしを脅かさぬよう、一定のルールを設ける配慮が求められる。',
      vi: '【Văn bản A】\nKhi bảo tồn khu phố lịch sử, ngày càng nhiều nơi chỉ giữ nguyên mặt ngoài tòa nhà theo kiểu xưa rồi cải tạo bên trong thành quán cà phê hay tiệm quà lưu niệm cho du khách. Đúng là doanh thu du lịch tăng lên, nhưng nếu cư dân từng sống ở đó rời đi hết thì khu phố chỉ biến thành một "công viên giải trí" đơn thuần. Bảo tồn tách rời khỏi đời sống cư dân buộc phải nói là đã đánh mất bản chất văn hóa.\n\n【Văn bản B】\nĐể kế thừa phố cổ cho thế hệ sau, chi phí duy tu lớn là không thể thiếu. Chỉ dựa vào gánh nặng của chính quyền và cư dân là thiếu thực tế, nên việc tận dụng làm tài nguyên du lịch để thu hút nguồn vốn bên ngoài cần được đánh giá tích cực. Tuy nhiên, cần đặt ra quy tắc nhất định để tiếng ồn và ùn tắc do du khách tăng đột biến không đe dọa đời sống người dân.',
      vocabNotes: '賄う（まかなう）: trang trải chi phí • 脅かす（おびやかす）: đe dọa • 〜と言わざるを得ない: buộc phải nói rằng...',
      prompt: '歴史的な街並みの保存と観光化について、AとBはどのような立場をとっているか。',
      questionVi: 'Về việc bảo tồn phố cổ và du lịch hóa, A và B giữ lập trường như thế nào?',
      options: [
        'AもBも、観光化によって街の本質が失われるとして、外部からの観光客の受け入れに反対している。',
        'Aは観光向けの改装によって住民の生活が失われることを批判し、Bは住民生活への配慮を条件に観光活用を肯定している。',
        'Aは建物の外観さえ維持すればよいと考え、Bは内部まで完全に昔のまま残すべきだと主張している。',
        'AもBも、維持費を確保するためには住民が街を離れることもやむを得ないと考えている。'
      ],
      answerIndex: 1,
      explanation: 'A phê phán việc biến phố cổ thành công viên du lịch làm mất đời sống cư dân; B ủng hộ tận dụng du lịch để có kinh phí duy tu NHƯNG kèm điều kiện đặt quy tắc bảo vệ đời sống người dân. Cả hai đều coi trọng cư dân nhưng thái độ với du lịch hóa khác nhau → Đáp án 2 chính xác tuyệt đối.'
    },
    {
      id: 'n1_dok_08',
      mondai: 'Mondai 11 • Đọc so sánh A & B (統合理解 — Đánh giá Nhân sự)',
      level: 'N1 Thực chiến',
      title: 'So sánh Quan điểm A & B về Chế độ Đánh giá theo Kết quả (成果主義)',
      jp: '【文章A】\n年齢や勤続年数ではなく個人の業績で報酬を決める成果主義は、社員の意欲を引き出す制度として導入が進んだ。しかし、短期的な数値目標ばかりが重視されると、社員はすぐに結果が出る仕事ばかりを選び、時間のかかる技術開発や後輩の育成を避けるようになる。長期的な組織の力を削ぐ危険性に目を向けるべきだ。\n\n【文章B】\n成果主義の導入によって「職場の協力関係が壊れた」と嘆く声があるが、それは制度そのものの欠陥ではなく、評価基準の設計が未熟だからである。個人の売上だけでなく、チームへの貢献や人材育成のプロセスも正当に評価項目に組み込めば、公平性と組織の成長を両立させることは十分に可能である。',
      vi: '【Văn bản A】\nChế độ đãi ngộ theo thành tích cá nhân thay vì tuổi tác hay thâm niên đã được áp dụng nhằm khơi dậy động lực nhân viên. Tuy nhiên khi chỉ coi trọng chỉ tiêu số liệu ngắn hạn, nhân viên sẽ chỉ chọn việc ra kết quả ngay và né tránh phát triển công nghệ dài hơi hay đào tạo đàn em. Cần nhìn nhận nguy cơ làm bào mòn sức mạnh dài hạn của tổ chức.\n\n【Văn bản B】\nCó ý kiến than phiền chế độ thành tích làm hỏng tinh thần hợp tác nơi làm việc, nhưng đó không phải khuyết điểm của bản thân chế độ mà do thiết kế tiêu chí đánh giá còn non kém. Nếu đưa cả sự đóng góp cho nhóm và quá trình đào tạo nhân sự vào hạng mục đánh giá công bằng bên cạnh doanh số cá nhân, hoàn toàn có thể dung hòa cả tính công bằng lẫn sự phát triển của組織.',
      vocabNotes: '削ぐ（そぐ）: làm suy giảm, bào mòn • 嘆く（なげく）: than thở • 両立（りょうりつ）: song hành, dung hòa cả hai',
      prompt: '成果主義における「人材育成」の扱いについて、AとBの述べ方として正しいものはどれか。',
      questionVi: 'Về vấn đề "đào tạo nhân sự" trong chế độ đánh giá theo thành tích, nhận định nào đúng với A và B?',
      options: [
        'Aは成果主義のもとでは人材育成が軽視されやすいと指摘し、Bは育成も評価基準に含めれば問題ないと述べている。',
        'AもBも、成果主義を維持しながら人材育成を行うことは不可能であると結論づけている。',
        'Aは人材育成よりも技術開発を優先すべきだと述べ、Bは個人の売上のみを評価すべきだと述べている。',
        'Aは評価基準の改善を求め、Bは年功序列の制度へ戻すべきだと主張している。'
      ],
      answerIndex: 0,
      explanation: 'A chỉ ra rủi ro nhân viên né tránh đào tạo đàn em (後輩の育成を避けるようになる); B chỉ ra giải pháp là đưa luôn quá trình đào tạo nhân sự vào tiêu chí chấm điểm (人材育成のプロセスも評価項目に組み込めば可能).'
    }
  ];

  const state = {
    tab: 'passages',     // 'passages' | 'strategies'
    idx: 0,
    answers: {},
    showTrans: {}
  };

  let mountEl = null;

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pickAnswer(p, optIdx) {
    if (!p || typeof state.answers[p.id] !== 'undefined') return;
    state.answers[p.id] = optIdx;
    state.showTrans[p.id] = true;
    const ok = optIdx === p.answerIndex;
    if (typeof recordSrsQuizOutcome === 'function') { try { recordSrsQuizOutcome(p.id, ok); } catch (_) {} }
    if (typeof recordQuizMetric === 'function') { try { recordQuizMetric(ok, 'reading'); } catch (_) {} }
    if (!ok && typeof recordMistake === 'function') {
      try {
        recordMistake({
          id: p.id,
          prompt: p.prompt,
          questionVi: p.questionVi,
          options: p.options,
          answerIndex: p.answerIndex,
          explanation: p.explanation,
          qType: 'reading'
        }, '2.5 Đọc hiểu Triết học N1', 'reading', { title: p.title, jp: p.jp });
      } catch (_) {}
    }
    render();
  }

  function render() {
    if (!mountEl) return;
    const doneCnt = Object.keys(state.answers).length;
    const okCnt = PASSAGES.filter((p) => state.answers[p.id] === p.answerIndex).length;
    const p = PASSAGES[state.idx] || PASSAGES[0];
    const picked = p ? state.answers[p.id] : undefined;
    const answered = typeof picked !== 'undefined';
    const transOn = p && (state.showTrans[p.id] || answered);

    mountEl.innerHTML = `
      <div class="space-y-4">
        <div class="bento-card p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[10px] font-black uppercase">2.5 • ĐẶC SẢN JLPT N1 • TRIẾT HỌC &amp; BÌNH LUẬN TRỪU TƯỢNG</span>
              <h2 class="text-xl sm:text-2xl font-black text-[#1F261A] dark:text-white mt-1">Bẻ Khóa Đọc Hiểu N1 (評論文 • 統合理解 A/B)</h2>
              <p class="text-xs text-[#525E48] dark:text-slate-300 mt-0.5">Chạm trực tiếp vào từ Kanji bất kỳ trong bài để tra nhanh • Đã hoàn thành: <b>${doneCnt}/${PASSAGES.length} bài</b> (Đúng ${okCnt}).</p>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="N1DokkaiMastery.setTab('passages')" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold ${state.tab === 'passages' ? 'forest-pill-btn' : 'bg-white dark:bg-white/10 border border-[#445E27]/20'}">📖 Thực chiến (${PASSAGES.length} bài)</button>
              <button type="button" onclick="N1DokkaiMastery.setTab('strategies')" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold ${state.tab === 'strategies' ? 'forest-pill-btn' : 'bg-white dark:bg-white/10 border border-[#445E27]/20'}">🧭 4 Chiến thuật N1</button>
            </div>
          </div>

          ${state.tab === 'passages' ? `
            <div class="flex flex-wrap gap-1.5 pt-1">
              ${PASSAGES.map((it, i) => {
                const ans = state.answers[it.id];
                const hasAns = typeof ans !== 'undefined';
                const isOk = ans === it.answerIndex;
                let cls = i === state.idx ? 'bg-[#354B1D] text-white border-[#354B1D]' : 'bg-white dark:bg-white/5 border-[#445E27]/20';
                if (hasAns && i !== state.idx) cls = isOk ? 'bg-emerald-100 text-emerald-950 border-emerald-400' : 'bg-rose-100 text-rose-950 border-rose-400';
                return `<button type="button" onclick="N1DokkaiMastery.go(${i})" class="px-3 py-1 rounded-full text-xs font-extrabold border transition ${cls}">Bài ${i + 1}${hasAns ? (isOk ? ' ✓' : ' ✗') : ''}</button>`;
              }).join('')}
            </div>
          ` : ''}
        </div>

        ${state.tab === 'strategies' ? `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${STRATEGIES.map((st) => `
              <article class="bento-card p-5 space-y-2.5">
                <span class="px-2.5 py-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D] text-[10px] font-black">${esc(st.badge)}</span>
                <h3 class="text-base font-black text-[#1F261A] dark:text-white">${esc(st.title)}</h3>
                <p class="text-xs text-[#525E48] dark:text-slate-300 leading-relaxed">${esc(st.summary)}</p>
                <ul class="space-y-1.5 pt-2 border-t border-[#445E27]/12 text-xs leading-relaxed">
                  ${st.tips.map((t) => `<li class="flex gap-2"><span class="font-black text-[#445E27]">•</span><span>${esc(t)}</span></li>`).join('')}
                </ul>
              </article>
            `).join('')}
          </div>
        ` : `
          <div class="bento-card p-5 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#445E27]/15">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2.5 py-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D] text-[11px] font-black">${esc(p.mondai)}</span>
                <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[10px] font-black">${esc(p.level)}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <button type="button" onclick="if(typeof speakJapanese==='function') speakJapanese(${JSON.stringify(p.jp.slice(0, 500))})" class="pill-btn px-3 py-1 text-xs font-extrabold bg-[#EEF1DC] text-[#283A18]">🔊 Nghe đoạn văn</button>
                <button type="button" onclick="N1DokkaiMastery.toggleTrans()" class="pill-btn px-3 py-1 text-xs font-extrabold bg-white dark:bg-white/10 border border-[#445E27]/20">${transOn ? '🙈 Ẩn dịch' : '🇻🇳 Xem dịch'}</button>
              </div>
            </div>

            <h3 class="text-lg font-black text-[#1F261A] dark:text-white">${esc(p.title)}</h3>

            <div data-tap-lookup="1" class="reading-passage rounded-2xl p-4 sm:p-5 bg-[#F9FAF2] dark:bg-white/5 border border-[#445E27]/20 text-sm sm:text-base jp-font leading-loose whitespace-pre-line text-[#1F261A] dark:text-slate-100">
              ${esc(p.jp)}
            </div>

            ${transOn ? `
              <div class="rounded-2xl p-4 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-300/60 space-y-1.5 text-xs leading-relaxed">
                <div class="font-black text-amber-950 dark:text-amber-200">🇻🇳 Bản dịch học thuật &amp; Từ vựng cốt lõi:</div>
                <div class="whitespace-pre-line text-[#28341E] dark:text-slate-200">${esc(p.vi)}</div>
                <div class="pt-1.5 border-t border-amber-300/40 font-bold text-[#354B1D] dark:text-emerald-300">📌 ${esc(p.vocabNotes)}</div>
              </div>
            ` : ''}

            <div class="rounded-2xl p-3.5 bg-[#EEF1DC]/65 dark:bg-white/5 border border-[#445E27]/15 space-y-1">
              <div class="text-sm sm:text-base font-black jp-font">❓ ${esc(p.prompt)}</div>
              ${transOn ? `<div class="text-xs italic opacity-80">${esc(p.questionVi)}</div>` : ''}
            </div>

            <div class="space-y-2">
              ${p.options.map((opt, oi) => {
                let cls = 'bg-white dark:bg-white/5 border-[#445E27]/20 hover:border-[#445E27]/60 text-[#1F261A] dark:text-white';
                if (answered) {
                  if (oi === p.answerIndex) cls = 'bg-emerald-100 dark:bg-emerald-900/50 border-emerald-500 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-400/50';
                  else if (oi === picked) cls = 'bg-rose-100 dark:bg-rose-900/40 border-rose-500 text-rose-950 dark:text-rose-100';
                  else cls = 'opacity-60 bg-white/60 dark:bg-white/5 border-[#445E27]/15';
                }
                return `
                  <button type="button" ${answered ? 'disabled' : ''} onclick="N1DokkaiMastery.answer(${oi})" class="w-full text-left p-3.5 rounded-2xl border-2 transition font-bold text-xs sm:text-sm flex items-start gap-3 ${cls}">
                    <span class="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">${oi + 1}</span>
                    <span class="jp-font leading-relaxed">${esc(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${answered ? `
              <div class="rounded-2xl p-4 border ${picked === p.answerIndex ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300' : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300'} space-y-1.5">
                <div class="text-sm font-black ${picked === p.answerIndex ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}">
                  ${picked === p.answerIndex ? '✅ Chính xác! Tư duy đọc hiểu chuẩn N1 (+FSRS-6).' : '❌ Bẫy N1! Đã lưu vào Sổ tay Câu Hay Sai để rà soát lại.'}
                </div>
                <div class="text-xs leading-relaxed">💡 ${esc(p.explanation)}</div>
              </div>
            ` : ''}

            <div class="flex items-center justify-between pt-2 border-t border-[#445E27]/12">
              <button type="button" ${state.idx <= 0 ? 'disabled' : ''} onclick="N1DokkaiMastery.go(${state.idx - 1})" class="pill-btn px-4 py-2 text-xs font-extrabold bg-white dark:bg-white/10 border border-[#445E27]/20 disabled:opacity-40">← Bài trước</button>
              <button type="button" ${state.idx >= PASSAGES.length - 1 ? 'disabled' : ''} onclick="N1DokkaiMastery.go(${state.idx + 1})" class="pill-btn px-5 py-2 text-xs font-extrabold forest-pill-btn disabled:opacity-40">Bài tiếp theo →</button>
            </div>
          </div>
        `}
      </div>
    `;
  }

  window.N1DokkaiMastery = {
    mount(el) { mountEl = el; render(); },
    unmount() { mountEl = null; },
    setTab(t) { state.tab = t === 'strategies' ? 'strategies' : 'passages'; render(); },
    go(i) { state.idx = Math.max(0, Math.min(PASSAGES.length - 1, Number(i) || 0)); render(); },
    toggleTrans() {
      const p = PASSAGES[state.idx];
      if (p) { state.showTrans[p.id] = !state.showTrans[p.id]; render(); }
    },
    answer(oi) { pickAnswer(PASSAGES[state.idx], oi); },
    getExamPassages() {
      return PASSAGES.map((p) => ({
        id: p.id,
        section: 'dokkai',
        sourceLabel: p.mondai,
        passageTitle: p.title,
        passageJp: p.jp,
        passageVi: p.vi,
        prompt: p.prompt,
        questionVi: p.questionVi,
        options: [...p.options],
        answerIndex: p.answerIndex,
        explanation: p.explanation
      }));
    }
  };
})();
