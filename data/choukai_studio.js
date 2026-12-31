/* ============================================================================
 * 4.8 PHÒNG LUYỆN NGHE HIỂU CHŌKAI JLPT N2 THỰC CHIẾN (MONDAI 1 – 5)
 * - 20 bài nghe thực chiến chuẩn cấu trúc JLPT N2 (đầy đủ 5 Mondai)
 * - Phát hội thoại Neural HD (/api/tts?lang=ja) từng lượt + tua lại từng câu + chỉnh tốc độ
 * - Chế độ thi thật: Ẩn Script khi nghe -> Chọn đáp án -> Hiện Script Nhật + Dịch Việt + Bẫy
 * - Đồng bộ FSRS-6, Sổ tay Câu Hay Sai & cung cấp kho đề cho Phần 4 (60đ) của 4.7 Phòng Thi 180đ
 * ============================================================================ */
(function () {
  'use strict';

  const CHOUKAI_BANK = [
    // ===== MONDAI 1: 課題理解 (Hiểu nhiệm vụ) =====
    {
      id: 'ck_m1_01',
      mondai: 1,
      mondaiLabel: 'Mondai 1 • 課題理解 (Hiểu nhiệm vụ)',
      title: 'Chuẩn bị tài liệu họp khách hàng',
      prompt: '女の人はこの後、まず何をしますか。',
      promptVi: 'Sau đây, người phụ nữ sẽ làm việc gì đầu tiên?',
      lines: [
        { spk: '男', jp: '佐藤さん、明日の会議の資料、もうコピーしてくれた？', vi: 'Sato ơi, tài liệu cuộc họp ngày mai em đã photo giúp anh chưa?' },
        { spk: '女', jp: 'あ、すみません。今データの最終チェックが終わったところです。これから印刷しようと思っていました。', vi: 'À, em xin lỗi. Em vừa mới kiểm tra lần cuối dữ liệu xong. Em đang định đi in bây giờ.' },
        { spk: '男', jp: 'そうか。じゃあ印刷する前に、営業部の田中さんにも内容を確認してもらってくれる？数字が変わったかもしれないんだ。', vi: 'Vậy à. Thế trước khi in, em nhờ anh Tanaka phòng Kinh doanh xác nhận lại nội dung giúp anh nhé? Có thể số liệu đã thay đổi đấy.' },
        { spk: '女', jp: 'わかりました。すぐ田中さんにメールで送ります。確認が取れたら印刷して会議室に並べておきますね。', vi: 'Em hiểu rồi. Em sẽ gửi email cho anh Tanaka ngay. Xác nhận xong em sẽ in rồi xếp sẵn trong phòng họp ạ.' }
      ],
      options: [
        '資料を印刷する',
        '田中さんに資料を送って確認を頼む',
        '会議室に資料を並べる',
        'データの最終チェックをする'
      ],
      answerIndex: 1,
      explanation: 'Người nam dặn 「印刷する前に、田中さんにも内容を確認してもらって」(trước khi in hãy nhờ Tanaka xác nhận) và người nữ đáp 「すぐ田中さんにメールで送ります」 → Việc làm ĐẦU TIÊN là gửi tài liệu cho Tanaka xác nhận.'
    },
    {
      id: 'ck_m1_02',
      mondai: 1,
      mondaiLabel: 'Mondai 1 • 課題理解 (Hiểu nhiệm vụ)',
      title: 'Đổi lịch giao hàng gấp',
      prompt: '男の人はこれから何をしますか。',
      promptVi: 'Người đàn ông sắp tới sẽ làm gì?',
      lines: [
        { spk: '女', jp: '課長、先ほど桜商事から電話がありまして、金曜日に届く予定の部品が一日遅れるそうです。', vi: 'Trưởng phòng ơi, vừa nãy công ty Sakura gọi điện báo linh kiện dự kiến giao thứ Sáu sẽ bị trễ 1 ngày ạ.' },
        { spk: '男', jp: 'えっ、土曜日になるのか。それだと来週月曜の生産スケジュールに間に合わないな。', vi: 'Hả, sang thứ Bảy sao? Thế thì không kịp lịch sản xuất thứ Hai tuần sau mất.' },
        { spk: '女', jp: '工場の方には私から連絡しておきましょうか。', vi: 'Để em liên hệ trước với bên nhà máy nhé?' },
        { spk: '男', jp: '頼むよ。僕は今から桜商事に直接電話して、せめて半分だけでも金曜に届けてもらえないか交渉してみる。', vi: 'Nhờ em nhé. Giờ anh sẽ gọi trực tiếp cho Sakura thương lượng xem ít nhất có giao được một nửa vào thứ Sáu không.' }
      ],
      options: [
        '工場に連絡する',
        '生産スケジュールを作り直す',
        '桜商事に電話して交渉する',
        '土曜日に部品を受け取りに行く'
      ],
      answerIndex: 2,
      explanation: 'Bẫy chia việc: người nữ nhận việc gọi nhà máy (「私から連絡しておきましょうか」→「頼むよ」), còn người nam làm 「桜商事に直接電話して交渉してみる」.'
    },
    {
      id: 'ck_m1_03',
      mondai: 1,
      mondaiLabel: 'Mondai 1 • 課題理解 (Hiểu nhiệm vụ)',
      title: 'Sửa máy in bị kẹt giấy',
      prompt: '女の人はこの後、何をしますか。',
      promptVi: 'Sau đây người phụ nữ sẽ làm gì?',
      lines: [
        { spk: '女', jp: 'あれ、コピー機がまた動かなくなっちゃった。紙が詰まっているみたい。', vi: 'Ơ, máy photo lại không chạy rồi. Hình như bị kẹt giấy.' },
        { spk: '男', jp: 'さっきも止まったよね。中の紙は取り除いた？', vi: 'Lúc nãy cũng bị dừng đấy. Em đã lấy giấy bên trong ra chưa?' },
        { spk: '女', jp: 'はい、紙は全部出したんですけど、エラー表示が消えなくて。電源を入れ直してみますね。', vi: 'Rồi ạ, em lấy hết giấy ra rồi nhưng thông báo lỗi không tắt. Để em thử bật lại nguồn nhé.' },
        { spk: '男', jp: '待って、エラー番号が出てるなら無理にいじらない方がいいよ。総務に連絡して修理業者を呼んでもらおう。僕が電話しておくから、急ぎの資料は三階のプリンターを使って。', vi: 'Khoan, nếu hiện mã lỗi thì đừng tự động vào. Báo hành chính gọi thợ sửa đi. Anh sẽ gọi điện, còn tài liệu gấp em sang dùng máy in tầng 3 nhé.' }
      ],
      options: [
        'コピー機の電源を入れ直す',
        '総務に修理を依頼する',
        '三階のプリンターで印刷する',
        '中の紙を取り除く'
      ],
      answerIndex: 2,
      explanation: 'Người nam ngăn việc bật lại nguồn, tự nhận việc gọi hành chính (「僕が電話しておく」) và bảo người nữ dùng máy in tầng 3 (「三階のプリンターを使って」).'
    },
    {
      id: 'ck_m1_04',
      mondai: 1,
      mondaiLabel: 'Mondai 1 • 課題理解 (Hiểu nhiệm vụ)',
      title: 'Đăng ký khóa học tiếng Anh online',
      prompt: '男の人はまず何をしなければなりませんか。',
      promptVi: 'Người đàn ông trước tiên phải làm gì?',
      lines: [
        { spk: '男', jp: 'すみません、会社の補助を使って英語のオンライン講座を申し込みたいんですが。', vi: 'Xin lỗi, tôi muốn dùng hỗ trợ của công ty để đăng ký khóa tiếng Anh online.' },
        { spk: '女', jp: 'はい。受講料の半額を会社が負担します。まず社内サイトから申請書をダウンロードして、上司の承認印をもらってください。', vi: 'Vâng. Công ty hỗ trợ nửa học phí. Trước tiên anh tải đơn đăng ký từ web nội bộ rồi xin dấu duyệt của cấp trên.' },
        { spk: '男', jp: 'なるほど。講座の申し込み自体はその後ですか。', vi: 'Ra vậy. Việc đăng ký khóa học là sau đó ạ?' },
        { spk: '女', jp: 'はい、承認が下りてから申し込んで、領収書を人事部に提出してください。', vi: 'Vâng, sau khi được duyệt mới đăng ký rồi nộp hóa đơn cho phòng Nhân sự ạ.' }
      ],
      options: [
        'オンライン講座に直接申し込む',
        '領収書を人事部に提出する',
        '申請書をダウンロードして上司の承認をもらう',
        '受講料の半額を振り込む'
      ],
      answerIndex: 2,
      explanation: 'Thứ tự chuẩn: ① Tải đơn & xin dấu sếp (まず〜) → ② Đăng ký khóa học → ③ Nộp hóa đơn.'
    },
    {
      id: 'ck_m1_05',
      mondai: 1,
      mondaiLabel: 'Mondai 1 • 課題理解 (Hiểu nhiệm vụ)',
      title: 'Thay đổi địa điểm tiệc chào mừng',
      prompt: '女の人はこれから何をしますか。',
      promptVi: 'Người phụ nữ sắp tới sẽ làm gì?',
      lines: [
        { spk: '男', jp: '来週の新人歓迎会だけど、参加者が思ったより増えて三十人になったんだ。予約していた店、二十五人までしか入れないよね。', vi: 'Tiệc chào mừng nhân viên mới tuần sau số người tăng lên 30 người rồi. Quán đã đặt chỉ chứa tối đa 25 người đúng không?' },
        { spk: '女', jp: '本当ですね。すぐ別の広いお店を探して予約し直します。今の店はキャンセルしておきますね。', vi: 'Đúng thật. Em sẽ tìm ngay quán rộng hơn đặt lại, rồi hủy quán hiện tại ạ.' },
        { spk: '男', jp: 'あ、キャンセルは新しい店が決まってからの方が安全だよ。まずは駅前の居酒屋に空きがあるか聞いてみて。', vi: 'À, hủy thì đợi chốt được quán mới hãy hủy cho chắc. Trước hết em hỏi thử quán nhậu trước ga xem còn chỗ không.' }
      ],
      options: [
        '今の店の予約をキャンセルする',
        '駅前の居酒屋に空きがあるか確認する',
        '参加者にメールで変更を知らせる',
        '参加者の人数を二十五人に減らす'
      ],
      answerIndex: 1,
      explanation: 'Bẫy hủy ngay lập tức: 「キャンセルは新しい店が決まってから」(đợi có quán mới hãy hủy), việc làm trước tiên là 「まずは駅前の居酒屋に空きがあるか聞いてみて」.'
    },

    // ===== MONDAI 2: ポイント理解 (Hiểu điểm chính) =====
    {
      id: 'ck_m2_01',
      mondai: 2,
      mondaiLabel: 'Mondai 2 • ポイント理解 (Hiểu điểm chính)',
      title: 'Lý do chọn căn hộ mới',
      prompt: '男の人が今のマンションに決めた一番の理由は何ですか。',
      promptVi: 'Lý do lớn nhất khiến người đàn ông chọn chung cư hiện tại là gì?',
      lines: [
        { spk: '女', jp: '引っ越し終わったんだって？新しいマンションはどう？', vi: 'Nghe nói cậu chuyển nhà xong rồi à? Chung cư mới thế nào?' },
        { spk: '男', jp: 'うん、駅から歩いて十五分かかるからちょっと遠いんだけどね。家賃も前より少し高くなったし。', vi: 'Ừ, đi bộ từ ga mất 15 phút nên hơi xa một chút. Tiền nhà cũng đắt hơn trước một ít.' },
        { spk: '女', jp: 'えっ、じゃあどうしてそこに決めたの？日当たりがいいとか？', vi: 'Ơ thế sao cậu lại chọn chỗ đó? Do nhiều nắng à?' },
        { spk: '男', jp: '日当たりは普通かな。決め手はね、オートロックと防犯カメラがしっかりしていて安心なことなんだ。夜遅く帰ることも多いから。', vi: 'Ánh sáng thì bình thường thôi. Điểm quyết định là khóa tự động và camera an ninh rất chắc chắn nên yên tâm. Mình hay về khuya mà.' }
      ],
      options: [
        '駅から近くて便利なこと',
        '家賃が前より安いこと',
        '日当たりがとてもいいこと',
        '防犯設備がしっかりしていること'
      ],
      answerIndex: 3,
      explanation: 'Từ khóa đắt giá 「決め手はね」(điểm quyết định là) + 「オートロックと防犯カメラがしっかりしていて安心」 = thiết bị chống trộm/an ninh tốt.'
    },
    {
      id: 'ck_m2_02',
      mondai: 2,
      mondaiLabel: 'Mondai 2 • ポイント理解 (Hiểu điểm chính)',
      title: 'Nguyên nhân doanh số giảm',
      prompt: '商品の売り上げが落ちた一番の原因は何だと言っていますか。',
      promptVi: 'Họ nói nguyên nhân lớn nhất khiến doanh số giảm là gì?',
      lines: [
        { spk: '男', jp: '先月の新商品の売り上げ、予想よりかなり伸び悩んでいますね。価格が少し高すぎたんでしょうか。', vi: 'Doanh số sản phẩm mới tháng trước chậm hơn dự kiến nhiều quá. Có phải giá hơi cao quá không nhỉ?' },
        { spk: '女', jp: 'アンケートを見ると、価格については納得しているお客様が多いんです。品質も高く評価されています。', vi: 'Xem khảo sát thì đa số khách hàng đều hài lòng với mức giá. Chất lượng cũng được đánh giá cao.' },
        { spk: '男', jp: 'じゃあ、どうして売れないんですか。', vi: 'Thế tại sao lại không bán được?' },
        { spk: '女', jp: '実は商品の存在自体がまだ知られていないんです。テレビやSNSでの宣伝が圧倒的に不足していたのが原因だと思います。', vi: 'Thực ra bản thân sản phẩm còn chưa được biết tới. Tôi nghĩ nguyên nhân là do quảng bá trên TV và mạng xã hội quá thiếu.' }
      ],
      options: [
        '価格が高すぎること',
        '商品の品質に問題があること',
        '宣伝が不足していること',
        '競合他社が値下げしたこと'
      ],
      answerIndex: 2,
      explanation: 'Giá và chất lượng đều được phủ định (được đánh giá tốt), nguyên nhân thật là 「宣伝が圧倒的に不足していた」(quảng bá quá thiếu).'
    },
    {
      id: 'ck_m2_03',
      mondai: 2,
      mondaiLabel: 'Mondai 2 • ポイント理解 (Hiểu điểm chính)',
      title: 'Lý do từ chối lời mời đi ăn',
      prompt: '女の人はどうして食事会に参加できませんか。',
      promptVi: 'Tại sao người phụ nữ không thể tham gia buổi ăn tối?',
      lines: [
        { spk: '男', jp: '今週の金曜日の夜、みんなで食事会をするんだけど、山田さんも来ない？', vi: 'Tối thứ Sáu tuần này mọi người đi ăn cùng nhau, Yamada có đi không?' },
        { spk: '女', jp: 'わあ、いいですね！残業も今週はなさそうだし、ぜひ行きたいところなんですが…。', vi: 'Oa, thích quá! Tuần này chắc cũng không tăng ca nên em rất muốn đi, nhưng mà...' },
        { spk: '男', jp: '何か用事があるの？', vi: 'Có việc bận gì à?' },
        { spk: '女', jp: '実は実家から母が遊びに来ることになっていて、夜空港まで迎えに行かなきゃいけないんです。', vi: 'Thực ra mẹ em từ quê lên chơi, tối em phải ra sân bay đón mẹ ạ.' }
      ],
      options: [
        '金曜日に残業があるから',
        '体調があまりよくないから',
        '母を空港へ迎えに行くから',
        '別の食事会の予定があるから'
      ],
      answerIndex: 2,
      explanation: '「残業も今週はなさそう」(không tăng ca) là bẫy phủ định; lý do thật là 「母が遊びに来る・空港まで迎えに行かなきゃいけない」.'
    },
    {
      id: 'ck_m2_04',
      mondai: 2,
      mondaiLabel: 'Mondai 2 • ポイント理解 (Hiểu điểm chính)',
      title: 'Ưu điểm của làm việc từ xa',
      prompt: '女の人は在宅勤務の一番のメリットは何だと言っていますか。',
      promptVi: 'Người phụ nữ nói ưu điểm lớn nhất của làm việc tại nhà là gì?',
      lines: [
        { spk: '男', jp: '在宅勤務が増えてから、生活リズムは変わった？', vi: 'Từ khi làm việc tại nhà nhiều hơn, nhịp sống cậu có thay đổi không?' },
        { spk: '女', jp: 'すごく変わりました。もちろん通勤の満員電車に乗らなくていいのも楽なんですが、私にとって一番大きいのは、朝夕の浮いた時間で資格の勉強ができるようになったことです。', vi: 'Thay đổi nhiều lắm. Tất nhiên không phải đi tàu đông cũng khỏe, nhưng điều lớn nhất với mình là tận dụng được thời gian dư sáng tối để học lấy chứng chỉ.' },
        { spk: '男', jp: 'なるほど、時間を有効活用できてるんだね。', vi: 'Ra vậy, cậu tận dụng thời gian hiệu quả thật.' }
      ],
      options: [
        '食費を節約できること',
        '空いた時間で資格の勉強ができること',
        '家族と過ごす時間が増えたこと',
        '会社の人と話すストレスが減ったこと'
      ],
      answerIndex: 1,
      explanation: 'Cụm báo đáp án 「私にとって一番大きいのは」(điều lớn nhất với tôi là) → 「浮いた時間で資格の勉強ができる」.'
    },

    // ===== MONDAI 3: 概要理解 (Hiểu khái quát) =====
    {
      id: 'ck_m3_01',
      mondai: 3,
      mondaiLabel: 'Mondai 3 • 概要理解 (Hiểu khái quát)',
      title: 'Thói quen đọc sách giấy và sách điện tử',
      prompt: '男の人は何について話していますか。',
      promptVi: 'Người đàn ông đang nói về điều gì?',
      lines: [
        { spk: '男', jp: '最近はスマートフォンやタブレットで電子書籍を読む人が増えています。持ち運びが便利で、暗い場所でも読めるのが魅力ですね。一方で、紙の本にはページをめくる感覚があり、記憶に残りやすいという研究結果もあります。どちらか一方に決めるのではなく、移動中は電子書籍、じっくり勉強したい時は紙の本というように、目的に応じて使い分けるのがおすすめです。', vi: 'Gần đây người đọc sách điện tử tăng lên nhờ tiện mang theo và đọc được nơi tối. Mặt khác, sách giấy có cảm giác lật trang và nghiên cứu cho thấy dễ nhớ hơn. Thay vì chỉ chọn một loại, tôi khuyên nên dùng linh hoạt theo mục đích: lúc di chuyển dùng sách điện tử, lúc học sâu dùng sách giấy.' }
      ],
      options: [
        '電子書籍の売上が急増している理由',
        '紙の本が将来なくなってしまうという予測',
        '電子書籍と紙の本を目的に応じて使い分ける提案',
        'スマートフォンで本を読む時の目の疲れ対策'
      ],
      answerIndex: 2,
      explanation: 'Câu chốt chủ đề ở cuối bài: 「目的に応じて使い分けるのがおすすめです」(khuyên nên phân biệt cách dùng tùy theo mục đích).'
    },
    {
      id: 'ck_m3_02',
      mondai: 3,
      mondaiLabel: 'Mondai 3 • 概要理解 (Hiểu khái quát)',
      title: 'Thông báo bảo trì hệ thống thư viện',
      prompt: 'このアナウンスで一番伝えたいことは何ですか。',
      promptVi: 'Điều thông báo này muốn truyền đạt nhất là gì?',
      lines: [
        { spk: '女', jp: 'ご利用の皆様にお知らせいたします。システム点検のため、今週の日曜日、午前九時から正午まで、館内の検索パソコンおよびインターネットからの予約サービスが一時停止いたします。なお、図書館自体は通常通り開館しており、カウンターでの貸し出しと返却はご利用いただけます。ご不便をおかけしますが、ご協力をお願いいたします。', vi: 'Xin thông báo tới quý độc giả. Do bảo trì hệ thống, từ 9h sáng đến 12h trưa Chủ Nhật tuần này, máy tính tra cứu trong thư viện và dịch vụ đặt trước qua mạng sẽ tạm ngừng. Thư viện vẫn mở cửa bình thường, quầy mượn và trả sách vẫn hoạt động.' }
      ],
      options: [
        '日曜日は図書館全体が休館になること',
        '日曜日の午前中、検索とネット予約が一時使えないこと',
        '本の返却期限が来週まで延長されること',
        '新しい検索パソコンが導入されること'
      ],
      answerIndex: 1,
      explanation: 'Thư viện KHÔNG đóng cửa (「通常通り開館」), chỉ tạm ngừng máy tra cứu và đặt sách online sáng Chủ Nhật.'
    },
    {
      id: 'ck_m3_03',
      mondai: 3,
      mondaiLabel: 'Mondai 3 • 概要理解 (Hiểu khái quát)',
      title: 'Cách ngủ trưa hiệu quả',
      prompt: '専門家が勧めている昼寝の方法はどれですか。',
      promptVi: 'Phương pháp ngủ trưa mà chuyên gia khuyên dùng là cách nào?',
      lines: [
        { spk: '男', jp: '午後の仕事の効率を上げるために、短い昼寝が効果的だと言われています。ただし、一時間以上ぐっすり眠ってしまうと、深い眠りに入ってしまい、起きた後に頭がぼんやりしてしまいます。理想的な時間は十五分から二十分程度です。また、午後三時以降の昼寝は夜の睡眠に影響するので避けた方がよいでしょう。', vi: 'Để tăng hiệu suất làm việc buổi chiều, ngủ trưa ngắn rất hiệu quả. Tuy nhiên nếu ngủ say hơn 1 tiếng sẽ rơi vào giấc ngủ sâu, tỉnh dậy đầu óc mơ màng. Thời gian lý tưởng là khoảng 15 đến 20 phút. Ngoài ra nên tránh ngủ trưa sau 3 giờ chiều vì ảnh hưởng giấc ngủ ban đêm.' }
      ],
      options: [
        '午後三時以降に一時間ほど深く眠ること',
        '午後三時までに十五分から二十分ほど短く眠ること',
        '昼寝は夜の睡眠に悪いので全くしないこと',
        '昼食を食べる前に三十分以上眠ること'
      ],
      answerIndex: 1,
      explanation: 'Kết hợp 2 điều kiện: 「十五分から二十分程度」 (15–20 phút) và 「午後三時以降は避ける」 (trước 3 giờ chiều).'
    },
    {
      id: 'ck_m3_04',
      mondai: 3,
      mondaiLabel: 'Mondai 3 • 概要理解 (Hiểu khái quát)',
      title: 'Giảm lãng phí thực phẩm tại siêu thị',
      prompt: 'このスーパーの取り組みの目的は何ですか。',
      promptVi: 'Mục đích hoạt động của siêu thị này là gì?',
      lines: [
        { spk: '女', jp: '最近、まだ食べられるのに捨てられてしまう食品ロスが大きな問題になっています。そこで当店では、消費期限が近い商品を手前から選んで買っていただいたお客様に、ポイントを加算するキャンペーンを始めました。一人ひとりの小さな選択が、ゴミを減らす大きな一歩につながります。', vi: 'Gần đây, lãng phí thực phẩm (bỏ đi đồ còn ăn được) đang là vấn đề lớn. Vì vậy cửa hàng chúng tôi mở chiến dịch cộng điểm cho khách chọn mua sản phẩm cận hạn đặt phía trước. Lựa chọn nhỏ của mỗi người sẽ góp phần lớn giảm rác thải.' }
      ],
      options: [
        '高級な輸入食品の売上を伸ばすこと',
        '食品の廃棄（食品ロス）を減らすこと',
        'レジの待ち時間を短縮すること',
        'ポイントカードの新規会員を増やすこと'
      ],
      answerIndex: 1,
      explanation: 'Toàn bài xoay quanh giải quyết 「食品ロス」(lãng phí thực phẩm) và 「ゴミを減らす」.'
    },

    // ===== MONDAI 4: 即時応答 (Phản xạ nhanh) =====
    {
      id: 'ck_m4_01',
      mondai: 4,
      mondaiLabel: 'Mondai 4 • 即時応答 (Phản xạ nhanh)',
      title: 'Phản xạ công sở #1 — 恐縮ですが',
      prompt: '男の人の発言に対する最も適切な返答を選んでください。',
      promptVi: 'Chọn câu đáp tự nhiên nhất cho lời nói của người đàn ông.',
      lines: [
        { spk: '男', jp: 'すみません、この荷物を会議室まで運ぶのを手伝っていただけませんか。', vi: 'Xin lỗi, chị có thể giúp tôi mang kiện hàng này tới phòng họp được không?' }
      ],
      options: [
        'ええ、喜んで。どちらに置きましょうか。',
        'いいえ、手伝っていただきありがとうございました。',
        'はい、私に手伝ってください。',
        'どういたしまして、またお願いします。'
      ],
      answerIndex: 0,
      explanation: 'Khi được nhờ giúp đỡ, cách đáp lịch sự và tự nhiên nhất là 「ええ、喜んで」(Vâng, tôi rất sẵn lòng).'
    },
    {
      id: 'ck_m4_02',
      mondai: 4,
      mondaiLabel: 'Mondai 4 • 即時応答 (Phản xạ nhanh)',
      title: 'Phản xạ công sở #2 — せっかくですが',
      prompt: '女の人の誘いに対する自然な返答はどれですか。',
      promptVi: 'Câu trả lời tự nhiên nhất cho lời mời của người phụ nữ là câu nào?',
      lines: [
        { spk: '女', jp: 'よかったら、今日の帰りにお茶でもどうですか。', vi: 'Nếu tiện, hôm nay tan làm đi uống trà một chút không?' }
      ],
      options: [
        'せっかくですが、今日はちょっと先約がありまして。',
        'おかげさまで、お茶はおいしいです。',
        'とんでもないです、帰りません。',
        'かまいませんよ、行きたくないんです。'
      ],
      answerIndex: 0,
      explanation: 'Mẫu từ chối lịch sự kinh điển N2: 「せっかくですが〜」(Cảm ơn thiện ý nhưng hôm nay tôi có hẹn trước mất rồi).'
    },
    {
      id: 'ck_m4_03',
      mondai: 4,
      mondaiLabel: 'Mondai 4 • 即時応答 (Phản xạ nhanh)',
      title: 'Phản xạ công sở #3 — 間に合いそうにない',
      prompt: '男の人の言葉に対する適切な返答はどれですか。',
      promptVi: 'Câu đáp phù hợp nhất là câu nào?',
      lines: [
        { spk: '男', jp: '電車が止まっちゃって、会議の開始に十分ほど遅れそうなんです。', vi: 'Tàu bị dừng rồi, chắc tôi sẽ trễ giờ bắt đầu họp khoảng 10 phút.' }
      ],
      options: [
        'わかりました。では先に始めておきますね。',
        'そうですか。もっと遅れてもいいですよ、中止しましたから。',
        'それは残念ですね、会議室を予約しておきます。',
        'お疲れ様です、もう帰っていいですよ。'
      ],
      answerIndex: 0,
      explanation: 'Trong tình huống báo trễ họp 10 phút, đáp lại hợp lý nhất là 「わかりました。では先に始めておきますね」(Tôi hiểu rồi, vậy chúng tôi cứ bắt đầu trước nhé).'
    },
    {
      id: 'ck_m4_04',
      mondai: 4,
      mondaiLabel: 'Mondai 4 • 即時応答 (Phản xạ nhanh)',
      title: 'Phản xạ công sở #4 — お手数をおかけして',
      prompt: '女の人の言葉に対する自然な返答はどれですか。',
      promptVi: 'Câu đáp tự nhiên nhất là câu nào?',
      lines: [
        { spk: '女', jp: '急なお願いで、お手数をおかけして申し訳ありません。', vi: 'Xin lỗi vì yêu cầu đột xuất đã làm phiền anh.' }
      ],
      options: [
        'いえいえ、とんでもないです。お気になさらないでください。',
        'はい、本当に面倒でした。',
        'こちらこそ、お手数をおかけしました。',
        '申し訳ありませんが、ありがとうございます。'
      ],
      answerIndex: 0,
      explanation: 'Khi đối phương xin lỗi vì làm phiền (お手数をおかけして申し訳ありません), câu đáp lịch sự chuẩn là 「いえいえ、とんでもないです。お気になさらないでください」(Không có gì đâu, đừng ngại nhé).'
    },

    // ===== MONDAI 5: 統合理解 (Tổng hợp thông tin) =====
    {
      id: 'ck_m5_01',
      mondai: 5,
      mondaiLabel: 'Mondai 5 • 統合理解 (Tổng hợp thông tin)',
      title: 'Chọn khách sạn cho chuyến công tác',
      prompt: '二人はどのホテルを予約することにしましたか。',
      promptVi: 'Hai người quyết định đặt khách sạn nào?',
      lines: [
        { spk: '男', jp: '来月の大阪出張のホテル、三つ候補があるんだけどどれがいいかな。', vi: 'Khách sạn công tác Osaka tháng sau có 3 ứng viên, chọn cái nào được nhỉ?' },
        { spk: '女', jp: '会社の規定で一泊一万円以内ですよね。まず「ホテルA」は駅直結で便利ですけど、一万二千円なので予算オーバーですね。', vi: 'Quy định công ty tối đa 10.000 yên/đêm nhỉ. Khách sạn A nối thẳng ga tiện nhưng 12.000 yên nên vượt ngân sách rồi.' },
        { spk: '男', jp: 'じゃあAは無理か。「ホテルB」は八千円で朝食付きだけど、駅からバスで二十分かかるんだよね。朝早い会議があるからきついな。', vi: 'Thế A chịu rồi. Khách sạn B 8.000 yên có bữa sáng nhưng đi xe buýt từ ga mất 20 phút. Sáng họp sớm thì vất vả quá.' },
        { spk: '女', jp: '残る「ホテルC」は九千五百円で、駅から徒歩五分です。朝食は付きませんが、近くにコンビニがたくさんありますよ。', vi: 'Còn lại khách sạn C giá 9.500 yên, đi bộ từ ga 5 phút. Không kèm bữa sáng nhưng gần đó có nhiều cửa hàng tiện lợi lắm.' },
        { spk: '男', jp: '予算内だし、駅近が一番ありがたいよ。そこにしよう！', vi: 'Vừa trong ngân sách, gần ga là quý nhất rồi. Chốt chỗ đó đi!' }
      ],
      options: [
        'ホテルA（駅直結・12,000円）',
        'ホテルB（バス20分・8,000円・朝食付き）',
        'ホテルC（徒歩5分・9,500円・朝食なし）',
        '別のホテルをもう一度探す'
      ],
      answerIndex: 2,
      explanation: 'Loại trừ chuẩn Mondai 5: A vượt ngân sách (> 10.000 yên), B xa ga (bất tiện họp sáng sớm) → Chốt C (9.500 yên, đi bộ 5 phút).'
    },
    {
      id: 'ck_m5_02',
      mondai: 5,
      mondaiLabel: 'Mondai 5 • 統合理解 (Tổng hợp thông tin)',
      title: 'Chọn gói hội viên phòng tập Gym',
      prompt: '女の人はどのコースに入会することにしましたか。',
      promptVi: 'Người phụ nữ quyết định đăng ký gói tập nào?',
      lines: [
        { spk: '男', jp: '当ジムには三つのコースがございます。「フルタイムコース」はいつでも利用できて月一万円。「デイタイムコース」は平日昼間のみで六千円。「ナイトコース」は夜六時以降と土日祝日で七千五百円です。', vi: 'Phòng gym có 3 gói: Full-time mọi khung giờ 10.000 yên/tháng; Daytime chỉ ban ngày ngày thường 6.000 yên; Night từ 18h tối và cuối tuần/lễ 7.500 yên.' },
        { spk: '女', jp: '平日は仕事が六時まであるので昼間は無理ですね。でも週末も通いたいし、なるべく安く抑えたいんです。', vi: 'Ngày thường tôi làm đến 6 giờ tối nên ban ngày không đi được. Nhưng tôi muốn tập cả cuối tuần và tiết kiệm chi phí nhất có thể.' },
        { spk: '男', jp: 'それでしたら、お仕事帰りにも週末にも使えてお得なコースがございますよ。', vi: 'Nếu vậy thì có gói rất hời dùng được cả lúc tan làm lẫn cuối tuần ạ.' },
        { spk: '女', jp: 'そうですね、それにします！', vi: 'Đúng rồi, tôi chọn gói đó!' }
      ],
      options: [
        'フルタイムコース（10,000円）',
        'デイタイムコース（6,000円）',
        'ナイトコース（7,500円）',
        '今回は入会を見送る'
      ],
      answerIndex: 2,
      explanation: 'Điều kiện: đi làm đến 18h (loại Daytime), muốn tập cuối tuần + tiết kiệm (loại Full-time đắt) → Chọn Night Course (từ 18h + cuối tuần, 7.500 yên).'
    },
    {
      id: 'ck_m5_03',
      mondai: 5,
      mondaiLabel: 'Mondai 5 • 統合理解 (Tổng hợp thông tin)',
      title: 'Chọn địa điểm tổ chức hội thảo',
      prompt: '二人はどの会場を使うことにしましたか。',
      promptVi: 'Hai người quyết định dùng hội trường nào?',
      lines: [
        { spk: '女', jp: '来月のセミナー会場ですが、参加者は五十人くらいの予定です。', vi: 'Về hội trường hội thảo tháng sau, dự kiến khoảng 50 người tham dự ạ.' },
        { spk: '男', jp: '第一ホールは百人入るけど、広すぎて寂しいし料金も高いね。', vi: 'Hội trường 1 chứa 100 người nhưng rộng quá trông vắng mà phí cũng cao.' },
        { spk: '女', jp: '第二会議室は六十人まで入れてちょうどいいんですが、プロジェクターが故障中で使えないそうです。', vi: 'Phòng họp 2 chứa tối đa 60 người rất vừa, nhưng nghe nói máy chiếu đang hỏng không dùng được.' },
        { spk: '男', jp: 'スライドを使うからプロジェクターは必須だな。第三会議室は？', vi: 'Dùng slide nên máy chiếu là bắt buộc. Còn phòng họp 3 thì sao?' },
        { spk: '女', jp: '定員七十人で設備も完璧です。少し駅から歩きますが、料金も予算内です。', vi: 'Sức chứa 70 người, thiết bị đầy đủ hoàn hảo. Đi bộ từ ga hơi xa chút nhưng giá trong ngân sách.' },
        { spk: '男', jp: 'よし、第三会議室を押さえよう。', vi: 'Tốt, chốt đặt phòng họp 3 đi.' }
      ],
      options: [
        '第一ホール（定員100人）',
        '第二会議室（定員60人・プロジェクター故障）',
        '第三会議室（定員70人・設備完備）',
        'オンライン開催に変更する'
      ],
      answerIndex: 2,
      explanation: 'Hội trường 1 quá rộng & đắt; Phòng 2 hỏng máy chiếu (không chiếu slide được) → Chốt Phòng họp 3 (70 người, thiết bị đầy đủ, trong ngân sách).'
    },
    // ===== 10 BÀI BỔ SUNG THỰC CHIẾN (NÂNG TỔNG LÊN 30 BÀI CHUẨN 5 MONDAI) =====
    {
      id: 'ck_m1_06',
      mondai: 1,
      mondaiLabel: 'Mondai 1 • 課題理解 (Hiểu nhiệm vụ)',
      title: 'Xử lý nhầm hóa đơn khách hàng',
      prompt: '女の人はこの後、まず何をしますか。',
      promptVi: 'Sau đây người phụ nữ sẽ làm việc gì đầu tiên?',
      lines: [
        { spk: '男', jp: 'さっき高橋商事から連絡があって、送った請求書の金額が間違っているそうだよ。', vi: 'Vừa nãy công ty Takahashi liên hệ báo số tiền trên hóa đơn gửi đi bị sai.' },
        { spk: '女', jp: '本当ですか！すぐ正しい請求書を作り直して郵送します。', vi: 'Thật ạ! Em sẽ làm lại ngay hóa đơn đúng rồi gửi bưu điện ạ.' },
        { spk: '男', jp: '待って、郵送する前にまず経理の鈴木さんに金額を確認してもらって。それから先方にお詫びの電話を入れておこう。', vi: 'Khoan, trước khi gửi bưu điện hãy nhờ chị Suzuki phòng Kế toán kiểm tra lại số tiền trước. Sau đó gọi điện xin lỗi đối tác.' },
        { spk: '女', jp: '承知しました。すぐ鈴木さんのところへ行きます。', vi: 'Em rõ rồi. Em qua chỗ chị Suzuki ngay.' }
      ],
      options: [
        '正しい請求書をすぐ郵送する',
        '経理の鈴木さんに金額を確認してもらう',
        '高橋商事にすぐ電話をかける',
        '課長に報告書を提出する'
      ],
      answerIndex: 1,
      explanation: '「まず経理の鈴木さんに金額を確認してもらって」→ việc làm đầu tiên là qua kế toán xác nhận số tiền.'
    },
    {
      id: 'ck_m1_07',
      mondai: 1,
      mondaiLabel: 'Mondai 1 • 課題理解 (Hiểu nhiệm vụ)',
      title: 'Đăng ký thẻ thư viện thành phố',
      prompt: '男の人は図書館のカードを作るために、次に何をしますか。',
      promptVi: 'Để làm thẻ thư viện, người đàn ông tiếp theo sẽ làm gì?',
      lines: [
        { spk: '男', jp: 'すみません、貸し出しカードを作りたいんですが、この申込書を書けばいいですか。', vi: 'Xin lỗi, tôi muốn làm thẻ mượn sách, điền tờ đơn này là được ạ?' },
        { spk: '女', jp: 'はい、ありがとうございます。ご住所が確認できるものはありますか。免許証か健康保険証をお願いします。', vi: 'Vâng, cảm ơn anh. Anh có giấy tờ xác nhận địa chỉ như bằng lái xe hay thẻ bảo hiểm không?' },
        { spk: '男', jp: 'あ、財布を車に置いてきちゃいました。すぐ取ってきます。', vi: 'À, tôi để quên ví trên xe rồi. Tôi ra lấy ngay đây.' }
      ],
      options: [
        '申込書を新しく書き直す',
        '車に財布を取りに行く',
        '本を三冊選んでカウンターに持ってくる',
        '市役所で住民票をもらってくる'
      ],
      answerIndex: 1,
      explanation: 'Người nam quên ví chứa giấy tờ tùy thân trên xe (「車に置いてきちゃいました。すぐ取ってきます」).'
    },
    {
      id: 'ck_m2_05',
      mondai: 2,
      mondaiLabel: 'Mondai 2 • ポイント理解 (Hiểu điểm chính)',
      title: 'Tiêu chí tuyển nhân viên bán hàng',
      prompt: '店長はアルバイトを採用する時、一番何を重視していますか。',
      promptVi: 'Khi tuyển nhân viên làm thêm, cửa hàng trưởng coi trọng điều gì nhất?',
      lines: [
        { spk: '女', jp: '店長、今度のアルバイト募集、やっぱり接客経験がある人の方がいいですよね。', vi: 'Anh quản lý ơi, đợt tuyển nhân viên lần này vẫn nên ưu tiên người có kinh nghiệm tiếp khách đúng không ạ?' },
        { spk: '男', jp: '経験があれば助かるけど、仕事自体は一週間もすれば誰でも覚えられるからね。', vi: 'Có kinh nghiệm thì đỡ nhưng bản thân công việc chỉ 1 tuần là ai cũng thuộc thôi.' },
        { spk: '女', jp: 'じゃあ、シフトにたくさん入れる人ですか。', vi: 'Vậy là người đi làm được nhiều ca ạ?' },
        { spk: '男', jp: 'それも大事だけど、一番はお客様に対して明るく挨拶できる人柄かな。お店の雰囲気はそれで決まるから。', vi: 'Cái đó cũng quan trọng, nhưng số một vẫn là tính cách chào hỏi khách niềm nở. Không khí cửa hàng quyết định ở điểm đó.' }
      ],
      options: [
        '接客の経験が豊富なこと',
        'シフトにたくさん入れること',
        'お客様に明るく挨拶できる人柄',
        'レジの操作が速いこと'
      ],
      answerIndex: 2,
      explanation: '「一番はお客様に対して明るく挨拶できる人柄かな」→ coi trọng nhất là thái độ chào hỏi niềm nở.'
    },
    {
      id: 'ck_m2_06',
      mondai: 2,
      mondaiLabel: 'Mondai 2 • ポイント理解 (Hiểu điểm chính)',
      title: 'Lý do chuyển sang đi làm bằng xe đạp',
      prompt: '男の人が自転車で通勤するようになった一番の理由は何ですか。',
      promptVi: 'Lý do lớn nhất người đàn ông chuyển sang đi làm bằng xe đạp là gì?',
      lines: [
        { spk: '女', jp: '最近、自転車で会社に来てるんだって？交通費の節約？', vi: 'Nghe nói gần đây anh đi làm bằng xe đạp à? Để tiết kiệm tiền tàu xe sao?' },
        { spk: '男', jp: '交通費は会社から出るから関係ないよ。実は先月の健康診断で運動不足を指摘されちゃってね。ジムに通う時間もないから、通勤を運動代わりにすることにしたんだ。', vi: 'Tiền đi lại công ty trả nên không liên quan. Thực ra tháng trước khám sức khỏe bị nhắc thiếu vận động. Không có thời gian đi gym nên tôi biến việc đi làm thành tập thể dục luôn.' }
      ],
      options: [
        '交通費を節約するため',
        '満員電車が嫌いだから',
        '運動不足を解消するため',
        '新しい自転車をもらったから'
      ],
      answerIndex: 2,
      explanation: '「健康診断で運動不足を指摘されちゃって・通勤を運動代わりに」→ giải quyết tình trạng thiếu vận động.'
    },
    {
      id: 'ck_m3_05',
      mondai: 3,
      mondaiLabel: 'Mondai 3 • 概要理解 (Hiểu khái quát)',
      title: 'Thông báo đổi cổng lên máy bay',
      prompt: 'このアナウンスを聞いた乗客は何に気をつけなければなりませんか。',
      promptVi: 'Hành khách nghe thông báo này cần chú ý điều gì?',
      lines: [
        { spk: '女', jp: '東京行き205便をご利用のお客様にご案内いたします。使用機材の到着遅れにより、出発時刻が十五分遅れ、十四時三十分に変更となりました。また、搭乗口も五番から八番に変更になっております。お間違えのないよう、八番搭乗口へお進みください。', vi: 'Xin thông báo tới hành khách chuyến bay 205 đi Tokyo. Do tàu bay đến muộn, giờ khởi hành lùi 15 phút sang 14h30. Ngoài ra cổng lên máy bay cũng đổi từ cổng 5 sang cổng 8. Xin quý khách di chuyển tới cổng số 8.' }
      ],
      options: [
        '便が欠航になったので予約を取り直すこと',
        '出発が15分遅れ、搭乗口が8番に変わったこと',
        '出発が15分早まったのですぐ5番搭乗口へ行くこと',
        '手荷物をもう一度預け直すこと'
      ],
      answerIndex: 1,
      explanation: 'Hai thay đổi đồng thời: trễ 15 phút (14:30) và đổi cổng từ 5 sang 8.'
    },
    {
      id: 'ck_m3_06',
      mondai: 3,
      mondaiLabel: 'Mondai 3 • 概要理解 (Hiểu khái quát)',
      title: 'Bí quyết thuyết trình dễ hiểu',
      prompt: '話し手がプレゼンで一番大切だと言っていることは何ですか。',
      promptVi: 'Người nói cho rằng điều quan trọng nhất khi thuyết trình là gì?',
      lines: [
        { spk: '男', jp: 'プレゼンテーションというと、たくさんのデータや美しいグラフをスライドに詰め込みがちですが、それでは聞き手の印象に残りません。一番大切なのは、この発表で何を伝えたいのか、結論を最初に一言で示すことです。その上で必要な根拠だけを絞って説明すれば、説得力が格段に上がります。', vi: 'Nói đến thuyết trình, nhiều người hay nhồi nhét dữ liệu và biểu đồ đẹp vào slide, nhưng thế lại khó đọng ấn tượng. Quan trọng nhất là nêu ngay kết luận bằng một câu ở đầu bài, rồi chỉ chọn dẫn chứng cần thiết để giải thích.' }
      ],
      options: [
        'できるだけ多くのデータやグラフを入れること',
        '結論を最初に分かりやすく一言で示すこと',
        'スライドを使わずに口頭だけで話すこと',
        '発表時間をできるだけ長くすること'
      ],
      answerIndex: 1,
      explanation: '「一番大切なのは、結論を最初に一言で示すことです」→ đưa ra kết luận ngắn gọn ngay từ đầu.'
    },
    {
      id: 'ck_m4_05',
      mondai: 4,
      mondaiLabel: 'Mondai 4 • 即時応答 (Phản xạ nhanh)',
      title: 'Phản xạ công sở #5 — お先失礼します',
      prompt: '同僚の挨拶に対する自然な返答を選んでください。',
      promptVi: 'Chọn câu đáp tự nhiên nhất cho lời chào của đồng nghiệp.',
      lines: [
        { spk: '女', jp: '今日の作業は終わりましたので、お先に失礼します。', vi: 'Công việc hôm nay xong rồi nên tôi xin phép về trước ạ.' }
      ],
      options: [
        'お疲れ様でした。また明日お願いします。',
        'いらっしゃいませ、気をつけて。',
        'どういたしまして、ゆっくり休んでください。',
        'すみません、私も先に帰ります。'
      ],
      answerIndex: 0,
      explanation: 'Đáp lại lời chào về trước 「お先に失礼します」 chuẩn văn hóa công sở Nhật là 「お疲れ様でした」.'
    },
    {
      id: 'ck_m4_06',
      mondai: 4,
      mondaiLabel: 'Mondai 4 • 即時応答 (Phản xạ nhanh)',
      title: 'Phản xạ công sở #6 — 承知いたしました',
      prompt: '上司の指示に対する最も適切な返答はどれですか。',
      promptVi: 'Câu đáp phù hợp nhất với chỉ thị của cấp trên là câu nào?',
      lines: [
        { spk: '男', jp: 'この見積書、今日の夕方五時までにメールで送っておいてくれる？', vi: 'Bảng báo giá này em gửi email trước 5 giờ chiều nay giúp anh nhé?' }
      ],
      options: [
        'はい、承知いたしました。五時までに必ずお送りします。',
        'はい、ご苦労様でした。',
        'いいえ、どういたしまして。',
        'わかりました、送ってあげますよ。'
      ],
      answerIndex: 0,
      explanation: 'Với cấp trên dùng khiêm nhường ngữ 「承知いたしました」(Em đã rõ / xin tuân lệnh), tuyệt đối không dùng 「〜てあげます」.'
    },
    {
      id: 'ck_m5_04',
      mondai: 5,
      mondaiLabel: 'Mondai 5 • 統合理解 (Tổng hợp thông tin)',
      title: 'Chọn quà cảm ơn khách hàng',
      prompt: '二人はどのお菓子を贈ることにしましたか。',
      promptVi: 'Hai người quyết định tặng loại bánh kẹo nào?',
      lines: [
        { spk: '女', jp: '取引先への手土産、どれにしましょうか。人数は二十人くらいで、日持ちするものがいいですよね。', vi: 'Quà biếu đối tác nên chọn loại nào ạ? Khoảng 20 người và nên chọn loại để được lâu nhỉ.' },
        { spk: '男', jp: 'そうだね。「抹茶ケーキ」はおいしいけど、賞味期限が三日しかないから避けよう。', vi: 'Đúng đấy. Bánh kem trà xanh ngon nhưng hạn dùng chỉ 3 ngày nên tránh đi.' },
        { spk: '女', jp: '「せんべい詰め合わせ」は個包装で三十枚入り、賞味期限も二ヶ月ありますよ。', vi: 'Hộp bánh gạo tổng hợp có 30 chiếc đóng gói riêng từng cái, hạn dùng tận 2 tháng.' },
        { spk: '男', jp: '「チョコレート」も個包装で一ヶ月持つけど、夏場だから溶ける心配があるな。じゃあ、せんべいに決まりだね！', vi: 'Sô-cô-la cũng gói riêng để được 1 tháng nhưng mùa hè sợ chảy mất. Vậy chốt bánh gạo nhé!' }
      ],
      options: [
        '抹茶ケーキ（賞味期限3日）',
        'せんべい詰め合わせ（個包装・30枚・2ヶ月）',
        'チョコレート（個包装・1ヶ月）',
        '果物の詰め合わせ'
      ],
      answerIndex: 1,
      explanation: 'Bánh trà xanh hạn ngắn (3 ngày), Sô-cô-la mùa hè dễ chảy → Chốt 「せんべい詰め合わせ」.'
    },
    {
      id: 'ck_m5_05',
      mondai: 5,
      mondaiLabel: 'Mondai 5 • 統合理解 (Tổng hợp thông tin)',
      title: 'Chọn khóa học luyện thi cuối tuần',
      prompt: '男の人はどのクラスに申し込むことにしましたか。',
      promptVi: 'Người đàn ông quyết định đăng ký lớp nào?',
      lines: [
        { spk: '女', jp: 'JLPT対策コースは三つあります。「総合クラス」は毎週土曜日の午前中で全分野を学びます。「読解集中クラス」は日曜日の午後、「聴解特訓クラス」は平日の夜七時からです。', vi: 'Khóa luyện thi JLPT có 3 lớp: Tổng hợp sáng thứ Bảy học đủ các phần; Đọc hiểu chiều Chủ Nhật; Luyện nghe 19h tối ngày thường.' },
        { spk: '男', jp: '平日は残業が多くて通えないんです。本当は聴解も苦手なんですが、読解でいつも時間が足りなくなるのが一番の悩みで…。土曜の午前中は子供のサッカーの試合があることが多いんですよね。', vi: 'Ngày thường tôi hay tăng ca không đi được. Thật ra nghe tôi cũng yếu nhưng lo nhất là đọc hiểu luôn thiếu giờ. Sáng thứ Bảy lại hay có trận bóng đá của con.' },
        { spk: '女', jp: 'それでしたら、日曜午後のクラスが一番合っていますね。', vi: 'Nếu vậy lớp chiều Chủ Nhật hợp với anh nhất ạ.' },
        { spk: '男', jp: 'そうですね、そちらでお願いします。', vi: 'Vâng, đăng ký lớp đó giúp tôi.' }
      ],
      options: [
        '総合クラス（土曜午前）',
        '読解集中クラス（日曜午後）',
        '聴解特訓クラス（平日夜）',
        'オンライン自習コース'
      ],
      answerIndex: 1,
      explanation: 'Ngày thường bận tăng ca (loại Nghe), sáng thứ Bảy bận đưa con đi đá bóng (loại Tổng hợp) → Chốt 「読解集中クラス」.'
    }
  ];

  const state = {
    mode: 'practice',   // 'practice' | 'minitest'
    mondaiFilter: 0,    // 0 = tất cả, 1..5
    curIdx: 0,
    answers: {},        // { itemId: optIdx }
    showScript: {},     // { itemId: true }
    rate: 0.95,
    playing: false,
    playToken: 0,
    activeLineIdx: -1,
    miniTest: null      // { items, idx, answers, submitted, endAt, timerId }
  };

  let mountEl = null;
  let sharedAudio = null;
  const audioCache = new Map();

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getFiltered() {
    if (!state.mondaiFilter) return CHOUKAI_BANK;
    return CHOUKAI_BANK.filter((x) => x.mondai === state.mondaiFilter);
  }

  function canUseNeural() {
    return /^https?:$/.test(window.location.protocol) && !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  }

  function stopAudio() {
    state.playing = false;
    state.playToken++;
    state.activeLineIdx = -1;
    if (sharedAudio) {
      try { sharedAudio.onended = null; sharedAudio.onerror = null; sharedAudio.pause(); } catch (_) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    render();
  }

  async function speakLineOnce(text, rate, token) {
    if (token !== state.playToken) return;
    const clean = String(text || '').trim();
    if (!clean) return;

    if (canUseNeural()) {
      try {
        let url = audioCache.get(clean);
        if (!url) {
          const res = await fetch(`/api/tts?lang=ja&text=${encodeURIComponent(clean.slice(0, 195))}`);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const blob = await res.blob();
          url = URL.createObjectURL(blob);
          audioCache.set(clean, url);
        }
        if (token !== state.playToken) return;
        if (!sharedAudio) {
          sharedAudio = new Audio();
          sharedAudio.playsInline = true;
        }
        await new Promise((resolve, reject) => {
          let done = false;
          const fin = () => { if (!done) { done = true; resolve(); } };
          sharedAudio.onended = fin;
          sharedAudio.onerror = reject;
          sharedAudio.src = url;
          sharedAudio.playbackRate = rate;
          setTimeout(fin, Math.max(5500, clean.length * 260 + 3500));
          sharedAudio.play().catch(reject);
        });
        return;
      } catch (_) {}
    }

    if (token !== state.playToken || !('speechSynthesis' in window)) return;
    await new Promise((resolve) => {
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'ja-JP';
        u.rate = rate;
        const voices = window.speechSynthesis.getVoices() || [];
        const v = voices.find((x) => /^ja/i.test(x.lang) && /kyoko|o-ren|nanami|google/i.test(x.name)) || voices.find((x) => /^ja/i.test(x.lang));
        if (v) u.voice = v;
        u.onend = fin;
        u.onerror = fin;
        setTimeout(fin, Math.max(5000, clean.length * 260 + 3500));
        window.speechSynthesis.speak(u);
      } catch (_) {
        fin();
      }
    });
  }

  async function playDialogue(item, startLine = 0) {
    if (!item) return;
    if (window.PassiveAudioPlayer && typeof window.PassiveAudioPlayer.isPlaying === 'function' && window.PassiveAudioPlayer.isPlaying()) {
      window.PassiveAudioPlayer.pause();
    }
    stopAudio();
    state.playing = true;
    const token = ++state.playToken;

    for (let i = startLine; i < item.lines.length; i++) {
      if (token !== state.playToken) return;
      state.activeLineIdx = i;
      render();
      await speakLineOnce(item.lines[i].jp, state.rate, token);
      if (token !== state.playToken) return;
      await new Promise((r) => setTimeout(r, 420));
    }

    // Đọc câu hỏi kết thúc giống đề thi JLPT thật
    if (token === state.playToken && item.prompt) {
      state.activeLineIdx = item.lines.length;
      render();
      await speakLineOnce(item.prompt, state.rate, token);
    }

    if (token === state.playToken) {
      state.playing = false;
      state.activeLineIdx = -1;
      render();
    }
  }

  function answerItem(item, optIdx) {
    if (!item || typeof state.answers[item.id] !== 'undefined') return;
    state.answers[item.id] = optIdx;
    state.showScript[item.id] = true;
    const isCorrect = optIdx === item.answerIndex;

    if (typeof recordSrsQuizOutcome === 'function') {
      try { recordSrsQuizOutcome(item.id, isCorrect); } catch (_) {}
    }
    if (typeof recordQuizMetric === 'function') {
      try { recordQuizMetric(isCorrect, 'listening'); } catch (_) {}
    }
    if (!isCorrect && typeof recordMistake === 'function') {
      try {
        recordMistake({
          id: item.id,
          prompt: `${item.title} — ${item.prompt}`,
          options: item.options,
          answerIndex: item.answerIndex,
          explanation: item.explanation,
          qType: 'listening'
        }, `4.8 Nghe hiểu Chōkai M${item.mondai}`, 'listening');
      } catch (_) {}
    }
    render();
  }

  function render() {
    if (!mountEl) return;
    const list = getFiltered();
    if (state.curIdx >= list.length) state.curIdx = 0;
    const item = list[state.curIdx];
    const picked = item ? state.answers[item.id] : undefined;
    const isAnswered = typeof picked !== 'undefined';
    const scriptVisible = item && (state.showScript[item.id] || isAnswered);
    const doneCount = Object.keys(state.answers).length;
    const correctCount = CHOUKAI_BANK.filter((x) => state.answers[x.id] === x.answerIndex).length;

    mountEl.innerHTML = `
      <div class="space-y-4">
        <div class="bento-card p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D] text-[10px] font-black uppercase">4.8 • LUYỆN NGHE HIỂU CHŌKAI N2 (NEURAL HD)</span>
              <h2 class="text-xl sm:text-2xl font-black text-[#1F261A] dark:text-white mt-1">Phòng Luyện Nghe Hiểu Chōkai (5 Mondai)</h2>
              <p class="text-xs text-[#525E48] dark:text-slate-300">Nghe hội thoại chuẩn đề thi N2 → Chọn đáp án → Mở Script song ngữ &amp; phân tích bẫy. Đã làm: <b>${doneCount}/${CHOUKAI_BANK.length}</b> (Đúng ${correctCount}).</p>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${state.mode === 'practice'
                ? `<button type="button" onclick="ChoukaiStudio.startMiniTest()" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white">🎯 Thi thử Mini 10 câu (12p)</button>`
                : `<button type="button" onclick="ChoukaiStudio.exitMiniTest()" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold bg-white dark:bg-white/10 border border-[#445E27]/20">← Về luyện từng bài</button>`}
              <select onchange="ChoukaiStudio.setRate(this.value)" class="px-3 py-1.5 rounded-full bg-white dark:bg-white/10 border border-[#445E27]/25 text-xs font-extrabold">
                <option value="0.8" ${state.rate === 0.8 ? 'selected' : ''}>Tốc độ 0.8x (Chậm)</option>
                <option value="0.9" ${state.rate === 0.9 ? 'selected' : ''}>Tốc độ 0.9x</option>
                <option value="0.95" ${state.rate === 0.95 ? 'selected' : ''}>Tốc độ 0.95x (Chuẩn)</option>
                <option value="1.1" ${state.rate === 1.1 ? 'selected' : ''}>Tốc độ 1.1x (Nhanh)</option>
              </select>
            </div>
          </div>

          ${state.mode === 'practice' ? `
          <div class="flex flex-wrap items-center gap-1.5">
            ${[
              [0, `Tất cả (${CHOUKAI_BANK.length})`],
              [1, 'Mondai 1 • Nhiệm vụ'],
              [2, 'Mondai 2 • Điểm chính'],
              [3, 'Mondai 3 • Khái quát'],
              [4, 'Mondai 4 • Phản xạ'],
              [5, 'Mondai 5 • Tổng hợp']
            ].map(([m, lbl]) => `
              <button type="button" onclick="ChoukaiStudio.setMondai(${m})" class="pill-btn px-3 py-1.5 text-xs font-extrabold ${state.mondaiFilter === m ? 'forest-pill-btn' : 'bg-white dark:bg-white/10 border border-[#445E27]/20'}">${lbl}</button>
            `).join('')}
          </div>
          ` : ''}
        </div>

        ${state.mode === 'minitest' && state.miniTest ? renderMiniTestCard() : (item ? `
          <div class="bento-card p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#445E27]/15">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black">Bài ${state.curIdx + 1}/${list.length}</span>
                <span class="text-xs font-extrabold text-[#445E27] dark:text-emerald-300">${esc(item.mondaiLabel)}</span>
              </div>
              <span class="text-xs font-bold opacity-75">${esc(item.title)}</span>
            </div>

            <!-- Trình phát hội thoại -->
            <div class="rounded-2xl p-4 bg-gradient-to-r from-[#1A2B18] via-[#263E21] to-[#304D28] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="space-y-1">
                <div class="text-xs font-black text-emerald-300 uppercase">🎧 Âm thanh hội thoại JLPT N2</div>
                <div class="text-sm font-bold">${state.playing ? (state.activeLineIdx >= item.lines.length ? '🔊 Đang đọc câu hỏi...' : `🔊 Đang phát lượt ${state.activeLineIdx + 1}/${item.lines.length}...`) : 'Bấm nút bên cạnh để nghe toàn bộ hội thoại & câu hỏi'}</div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${state.playing
                  ? `<button type="button" onclick="ChoukaiStudio.stop()" class="px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-xs font-black">⏹ Dừng nghe</button>`
                  : `<button type="button" onclick="ChoukaiStudio.playCurrent()" class="px-5 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#122011] text-xs font-black">▶ Nghe bài này</button>`}
                <button type="button" onclick="ChoukaiStudio.toggleScript()" class="px-3.5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold">${scriptVisible ? '🙈 Ẩn Script' : '📜 Xem Script'}</button>
              </div>
            </div>

            <!-- Câu hỏi -->
            <div class="rounded-2xl p-3.5 bg-[#EEF1DC]/60 dark:bg-white/5 border border-[#445E27]/15 space-y-1">
              <div class="text-base font-black jp-font text-[#1F261A] dark:text-white">❓ ${esc(item.prompt)}</div>
              ${scriptVisible ? `<div class="text-xs text-[#525E48] dark:text-slate-300 italic">${esc(item.promptVi)}</div>` : ''}
            </div>

            <!-- 4 Đáp án -->
            <div class="space-y-2">
              ${item.options.map((opt, oi) => {
                let cls = 'bg-white dark:bg-white/5 border-[#445E27]/20 hover:border-[#445E27]/60 text-[#1F261A] dark:text-white';
                if (isAnswered) {
                  if (oi === item.answerIndex) cls = 'bg-emerald-100 dark:bg-emerald-900/50 border-emerald-500 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-400/50';
                  else if (oi === picked) cls = 'bg-rose-100 dark:bg-rose-900/40 border-rose-500 text-rose-950 dark:text-rose-100';
                  else cls = 'opacity-60 bg-white/60 dark:bg-white/5 border-[#445E27]/15';
                }
                return `
                  <button type="button" ${isAnswered ? 'disabled' : ''} onclick="ChoukaiStudio.answer(${oi})" class="w-full text-left p-3.5 rounded-2xl border-2 transition font-bold text-sm sm:text-base flex items-center gap-3 ${cls}">
                    <span class="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 text-xs font-black flex items-center justify-center shrink-0">${oi + 1}</span>
                    <span class="jp-font">${esc(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${isAnswered ? `
              <div class="rounded-2xl p-4 border ${picked === item.answerIndex ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300' : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300'} space-y-1.5">
                <div class="text-sm font-black ${picked === item.answerIndex ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}">
                  ${picked === item.answerIndex ? '✅ Chính xác! Đã cộng FSRS-6.' : '❌ Chưa đúng! Đã lưu vào Sổ tay Câu Hay Sai để ôn lại.'}
                </div>
                <div class="text-xs leading-relaxed">💡 ${esc(item.explanation)}</div>
              </div>
            ` : ''}

            <!-- Script hội thoại song ngữ (bấm từng câu để tua nghe lại!) -->
            ${scriptVisible ? `
              <div class="rounded-2xl p-4 bg-[#F9FAF2] dark:bg-white/5 border border-[#445E27]/15 space-y-2.5">
                <div class="text-xs font-black text-[#354B1D] dark:text-emerald-300">📜 Script hội thoại &amp; Bản dịch (chạm từng câu để nghe lại câu đó)</div>
                <div class="space-y-2">
                  ${item.lines.map((ln, li) => `
                    <div class="p-2.5 rounded-xl border transition flex items-start gap-2.5 ${state.activeLineIdx === li ? 'bg-emerald-100/80 dark:bg-emerald-900/40 border-emerald-400' : 'bg-white dark:bg-white/5 border-[#445E27]/12'}">
                      <button type="button" onclick="ChoukaiStudio.playSingleLine(${li})" class="shrink-0 w-7 h-7 rounded-full bg-[#EEF1DC] text-[#283A18] text-xs font-black flex items-center justify-center" title="Nghe lại câu này">🔊</button>
                      <div class="min-w-0 flex-1 space-y-0.5">
                        <div class="text-sm font-bold jp-font text-[#1F261A] dark:text-white"><span class="text-xs font-black text-[#445E27] dark:text-emerald-300 mr-1">${esc(ln.spk)}:</span>${esc(ln.jp)}</div>
                        <div class="text-xs text-[#525E48] dark:text-slate-300">${esc(ln.vi)}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="flex items-center justify-between gap-2 pt-2 border-t border-[#445E27]/12">
              <button type="button" ${state.curIdx <= 0 ? 'disabled' : ''} onclick="ChoukaiStudio.go(${state.curIdx - 1})" class="pill-btn px-4 py-2 text-xs font-extrabold bg-white dark:bg-white/10 border border-[#445E27]/20 disabled:opacity-40">← Bài trước</button>
              <button type="button" ${state.curIdx >= list.length - 1 ? 'disabled' : ''} onclick="ChoukaiStudio.go(${state.curIdx + 1})" class="pill-btn px-5 py-2 text-xs font-extrabold forest-pill-btn disabled:opacity-40">Bài tiếp theo →</button>
            </div>
          </div>
        ` : '')}
      </div>
    `;
  }

  function renderMiniTestCard() {
    const mt = state.miniTest;
    if (!mt) return '';
    if (mt.submitted) {
      const okCnt = mt.items.filter((q, i) => mt.answers[i] === q.answerIndex).length;
      const score60 = Math.round((okCnt / mt.items.length) * 60);
      return `
        <div class="bento-card p-6 space-y-4">
          <div class="text-center space-y-2 pb-4 border-b border-[#445E27]/15">
            <div class="text-3xl">${score60 >= 38 ? '🏆' : score60 >= 19 ? '💪' : '⚠️'}</div>
            <h3 class="text-xl font-black">Kết quả Mini Test Nghe Hiểu Chōkai</h3>
            <div class="text-3xl font-black ${score60 < 19 ? 'text-rose-600' : 'text-emerald-700'}">${okCnt}/${mt.items.length} câu • Quy đổi ${score60}/60 điểm</div>
            <div class="text-xs opacity-80">${score60 < 19 ? '⚠ Cảnh báo dưới điểm liệt 19/60 — hãy nghe lại kỹ các câu sai bên dưới!' : '✓ Đạt trên mức điểm liệt 19/60! Câu sai đã lưu vào Sổ tay Câu Hay Sai.'}</div>
            <div class="pt-2 flex justify-center gap-2">
              <button type="button" onclick="ChoukaiStudio.startMiniTest()" class="pill-btn px-4 py-2 text-xs font-extrabold forest-pill-btn">🔄 Làm đề 10 câu mới</button>
              <button type="button" onclick="ChoukaiStudio.exitMiniTest()" class="pill-btn px-4 py-2 text-xs font-extrabold bg-white border border-[#445E27]/20">Về luyện từng bài</button>
            </div>
          </div>
          <div class="space-y-2.5">
            ${mt.items.map((q, i) => {
              const ok = mt.answers[i] === q.answerIndex;
              return `
                <div class="rounded-2xl p-3.5 border ${ok ? 'bg-emerald-50/50 border-emerald-300' : 'bg-rose-50/60 border-rose-300'} space-y-1">
                  <div class="flex items-center justify-between text-xs font-black">
                    <span>Câu ${i + 1} • ${esc(q.mondaiLabel)}</span>
                    <span class="${ok ? 'text-emerald-700' : 'text-rose-600'}">${ok ? '✓ Đúng' : `✗ Chọn (${typeof mt.answers[i] === 'number' ? mt.answers[i] + 1 : '—'}) • Đúng (${q.answerIndex + 1})`}</span>
                  </div>
                  <div class="text-sm font-bold jp-font">${esc(q.prompt)}</div>
                  <div class="text-xs font-bold text-emerald-800">Đáp án: ${q.answerIndex + 1}) ${esc(q.options[q.answerIndex])}</div>
                  <div class="text-xs">💡 ${esc(q.explanation)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    const q = mt.items[mt.idx];
    const picked = mt.answers[mt.idx];
    const remSec = Math.max(0, Math.ceil((mt.endAt - Date.now()) / 1000));
    const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
    const ss = String(remSec % 60).padStart(2, '0');

    return `
      <div class="bento-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#445E27]/15">
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black">⏱ ${mm}:${ss}</span>
            <span class="text-xs font-black">Câu ${mt.idx + 1}/${mt.items.length} • ${esc(q.mondaiLabel)}</span>
          </div>
          <button type="button" onclick="ChoukaiStudio.submitMiniTest()" class="pill-btn px-4 py-1.5 text-xs font-extrabold bg-rose-600 text-white">Nộp bài (${Object.keys(mt.answers).length}/${mt.items.length})</button>
        </div>
        <div class="rounded-2xl p-4 bg-gradient-to-r from-[#1A2B18] to-[#2B4624] text-white flex flex-wrap items-center justify-between gap-3">
          <div class="text-xs font-bold">${state.playing ? '🔊 Đang phát hội thoại thi thử...' : '🎧 Ẩn Script khi đang làm Mini Test — Bấm nghe rồi chọn đáp án!'}</div>
          ${state.playing
            ? `<button type="button" onclick="ChoukaiStudio.stop()" class="px-4 py-2 rounded-full bg-rose-500 text-white text-xs font-black">⏹ Dừng</button>`
            : `<button type="button" onclick="ChoukaiStudio.playMiniCurrent()" class="px-4 py-2 rounded-full bg-emerald-400 text-[#122011] text-xs font-black">▶ Nghe câu ${mt.idx + 1}</button>`}
        </div>
        <div class="text-base font-black jp-font">❓ ${esc(q.prompt)}</div>
        <div class="space-y-2">
          ${q.options.map((opt, oi) => `
            <button type="button" onclick="ChoukaiStudio.pickMini(${oi})" class="w-full text-left p-3.5 rounded-2xl border-2 transition font-bold text-sm flex items-center gap-3 ${picked === oi ? 'bg-[#354B1D] border-[#354B1D] text-white' : 'bg-white dark:bg-white/5 border-[#445E27]/20'}">
              <span class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${picked === oi ? 'bg-emerald-400 text-[#122011]' : 'bg-black/5'}">${oi + 1}</span>
              <span class="jp-font">${esc(opt)}</span>
            </button>
          `).join('')}
        </div>
        <div class="flex items-center justify-between pt-2">
          <button type="button" ${mt.idx <= 0 ? 'disabled' : ''} onclick="ChoukaiStudio.goMini(${mt.idx - 1})" class="pill-btn px-4 py-2 text-xs font-extrabold bg-white border border-[#445E27]/20 disabled:opacity-40">← Câu trước</button>
          <button type="button" ${mt.idx >= mt.items.length - 1 ? 'disabled' : ''} onclick="ChoukaiStudio.goMini(${mt.idx + 1})" class="pill-btn px-5 py-2 text-xs font-extrabold forest-pill-btn disabled:opacity-40">Câu tiếp →</button>
        </div>
      </div>
    `;
  }

  window.ChoukaiStudio = {
    mount(container) {
      mountEl = container;
      render();
    },
    unmount() {
      stopAudio();
      if (state.miniTest && state.miniTest.timerId) clearInterval(state.miniTest.timerId);
      mountEl = null;
    },
    startMiniTest() {
      stopAudio();
      if (state.miniTest && state.miniTest.timerId) clearInterval(state.miniTest.timerId);
      const shuffled = [...CHOUKAI_BANK].sort(() => Math.random() - 0.5).slice(0, 10);
      state.mode = 'minitest';
      state.miniTest = {
        items: shuffled,
        idx: 0,
        answers: {},
        submitted: false,
        endAt: Date.now() + 12 * 60 * 1000,
        timerId: null
      };
      state.miniTest.timerId = setInterval(() => {
        if (!state.miniTest || state.miniTest.submitted) return;
        if (Date.now() >= state.miniTest.endAt) {
          window.ChoukaiStudio.submitMiniTest();
        } else {
          render();
        }
      }, 1000);
      render();
    },
    exitMiniTest() {
      stopAudio();
      if (state.miniTest && state.miniTest.timerId) clearInterval(state.miniTest.timerId);
      state.miniTest = null;
      state.mode = 'practice';
      render();
    },
    playMiniCurrent() {
      if (state.miniTest && state.miniTest.items[state.miniTest.idx]) {
        playDialogue(state.miniTest.items[state.miniTest.idx], 0);
      }
    },
    pickMini(oi) {
      if (!state.miniTest || state.miniTest.submitted) return;
      state.miniTest.answers[state.miniTest.idx] = oi;
      render();
    },
    goMini(idx) {
      if (!state.miniTest) return;
      stopAudio();
      state.miniTest.idx = Math.max(0, Math.min(state.miniTest.items.length - 1, Number(idx) || 0));
      render();
    },
    submitMiniTest() {
      const mt = state.miniTest;
      if (!mt || mt.submitted) return;
      stopAudio();
      if (mt.timerId) clearInterval(mt.timerId);
      mt.submitted = true;
      mt.items.forEach((q, i) => {
        const ok = mt.answers[i] === q.answerIndex;
        if (typeof recordSrsQuizOutcome === 'function') { try { recordSrsQuizOutcome(q.id, ok); } catch (_) {} }
        if (typeof recordQuizMetric === 'function') { try { recordQuizMetric(ok, 'listening'); } catch (_) {} }
        if (!ok && typeof recordMistake === 'function') {
          try {
            recordMistake({ id: q.id, prompt: `${q.title} — ${q.prompt}`, options: q.options, answerIndex: q.answerIndex, explanation: q.explanation, qType: 'listening' }, '4.8 Mini Test Chōkai', 'listening');
          } catch (_) {}
        }
      });
      render();
    },
    setMondai(m) {
      stopAudio();
      state.mondaiFilter = Number(m) || 0;
      state.curIdx = 0;
      render();
    },
    setRate(r) {
      state.rate = Number(r) || 0.95;
      render();
    },
    go(idx) {
      stopAudio();
      const list = getFiltered();
      state.curIdx = Math.max(0, Math.min(list.length - 1, Number(idx) || 0));
      render();
    },
    playCurrent() {
      const list = getFiltered();
      playDialogue(list[state.curIdx], 0);
    },
    async playSingleLine(lineIdx) {
      const list = getFiltered();
      const item = list[state.curIdx];
      if (!item || !item.lines[lineIdx]) return;
      stopAudio();
      state.playing = true;
      const token = ++state.playToken;
      state.activeLineIdx = lineIdx;
      render();
      await speakLineOnce(item.lines[lineIdx].jp, state.rate, token);
      if (token === state.playToken) {
        state.playing = false;
        state.activeLineIdx = -1;
        render();
      }
    },
    stop: stopAudio,
    toggleScript() {
      const list = getFiltered();
      const item = list[state.curIdx];
      if (!item) return;
      state.showScript[item.id] = !state.showScript[item.id];
      render();
    },
    answer(optIdx) {
      const list = getFiltered();
      answerItem(list[state.curIdx], optIdx);
    },
    getExamBank() {
      return CHOUKAI_BANK.map((x) => ({ ...x }));
    },
    playQuestionAudio(item, rate = 0.95) {
      return playDialogue(item, 0);
    }
  };
})();
