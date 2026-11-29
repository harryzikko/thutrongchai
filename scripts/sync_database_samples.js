const fs = require('fs');
const path = require('path');

const dbPath = path.join(process.cwd(), 'data', 'database.json');
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

// Filter out the old sample bottles, keep user created bottles
const userBottles = db.bottles.filter(b => !b.id.startsWith('sample-bottle-'));

const now = Date.now();
const hour = 3600000;
const day = 86400000;

const sampleBottles = [
  {
    id: 'sample-bottle-01',
    authorDevice: 'dev_stranger_hn_01',
    nickname: 'Hà Nội mùa gió',
    text: 'Đêm nay Hà Nội chuyển gió mùa. Ngồi bên khung cửa sổ nhìn từng dòng xe thưa thớt, tự nhiên thấy lòng chùng xuống. Đôi khi sự cô đơn không phải là ở một mình, mà là giữa triệu người nhưng chẳng thể nói với ai rằng mình đang kiệt sức. Mong ai đó nhặt được chiếc chai này sẽ có một giấc ngủ thật ngon, không mộng mị.',
    mood: 'Buồn',
    topic: 'Cô đơn',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 1,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 142,
    heartsCount: 12,
    replies: [
      {
        id: 'reply-s01-1',
        bottleId: 'sample-bottle-01',
        authorDevice: 'dev_stranger_dn_11',
        text: 'Gió mùa về nhớ mặc ấm nhé bạn. Bạn đã cố gắng cả ngày dài rồi, giờ là lúc để trái tim được nghỉ ngơi.',
        isHidden: false,
        createdAt: new Date(now - hour * 5).toISOString(),
        heartsCount: 4
      }
    ],
    createdAt: new Date(now - hour * 12).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-02',
    authorDevice: 'dev_stranger_sg_02',
    nickname: 'Cú Đêm Sài Gòn',
    text: 'Có những ngày tan sở lúc 9 giờ tối, nhìn thành phố rực rỡ ánh đèn mà không biết đâu là nơi mình thực sự thuộc về. KPI, báo cáo, deadline dồn dập khiến mình quên mất lần cuối cùng mình cười thật lòng là khi nào. Nếu bạn cũng đang chạy đua với cuộc đời, dừng lại uống một ngụm nước ấm nhé. Đừng quên bản thân.',
    mood: 'Mệt',
    topic: 'Công việc',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 1,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 89,
    heartsCount: 21,
    replies: [
      {
        id: 'reply-s02-1',
        bottleId: 'sample-bottle-02',
        authorDevice: 'dev_stranger_vt_15',
        text: 'Công việc quan trọng, nhưng bạn mới là tài sản lớn nhất. Thở sâu một hơi và về nhà nghỉ ngơi thôi.',
        isHidden: false,
        createdAt: new Date(now - hour * 3).toISOString(),
        heartsCount: 6
      }
    ],
    createdAt: new Date(now - hour * 8).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-03',
    authorDevice: 'dev_stranger_hue_03',
    nickname: 'Sĩ tử Cố Đô',
    text: 'Tháng sau mình bước vào kỳ thi quyết định cả một chặng đường. Sách vở chất đống, đêm nào cũng thức đến 2-3 giờ sáng với một ly cà phê đặc quánh. Có những lúc nước mắt tự rơi vì áp lực và nỗi sợ thi trượt. Xin đại dương gửi chút bình yên và may mắn cho tất cả những ai đang ôn thi như mình.',
    mood: 'Lo âu',
    topic: 'Áp lực thi cử',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 1,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 65,
    heartsCount: 35,
    replies: [
      {
        id: 'reply-s03-1',
        bottleId: 'sample-bottle-03',
        authorDevice: 'dev_stranger_ct_09',
        text: 'Mọi nỗ lực trong bóng tối đều sẽ nở hoa dưới ánh mặt trời. Vững tin lên nhé, bạn làm được mà!',
        isHidden: false,
        createdAt: new Date(now - hour * 6).toISOString(),
        heartsCount: 10
      }
    ],
    createdAt: new Date(now - hour * 18).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-04',
    authorDevice: 'dev_stranger_dl_04',
    nickname: 'Gió Cao Nguyên',
    text: 'Chúng mình đã đi cùng nhau qua 4 mùa hoa dã quỳ ở Đà Lạt, vậy mà lại dừng lại ở ngã rẽ của tuổi 25. Không cãi vã, không oán trách, chỉ là hai đứa chọn hai hướng đi khác nhau. Mình thả chiếc chai này để trả lại đại dương những kỷ niệm êm đềm nhất. Chúc cậu một đời an yên, dù cạnh cậu không còn là mình nữa.',
    mood: 'Buồn',
    topic: 'Tình cảm',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 2,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 210,
    heartsCount: 45,
    replies: [
      {
        id: 'reply-s04-1',
        bottleId: 'sample-bottle-04',
        authorDevice: 'dev_stranger_qn_07',
        text: 'Tôn trọng và buông tay trong êm đẹp là sự trưởng thành dịu dàng nhất. Thời gian sẽ xoa dịu tất cả.',
        isHidden: false,
        createdAt: new Date(now - hour * 10).toISOString(),
        heartsCount: 14
      }
    ],
    createdAt: new Date(now - hour * 24).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-05',
    authorDevice: 'dev_stranger_qn_05',
    nickname: 'Đứa con xa quê',
    text: 'Đã bao lâu rồi bạn chưa gọi điện về cho mẹ? Hôm nay mẹ gọi hỏi: "Ở trọ có thiếu thốn chi không con?", tự nhiên họng nghẹn đắng. Ra đời va vấp bao nhiêu, về nhà vẫn chỉ là đứa trẻ thích ăn bát canh chua mẹ nấu. Nếu còn có gia đình để nhớ, hãy trân trọng từng phút giây nhé.',
    mood: 'Bình yên',
    topic: 'Gia đình',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 1,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 175,
    heartsCount: 52,
    replies: [
      {
        id: 'reply-s05-1',
        bottleId: 'sample-bottle-05',
        authorDevice: 'dev_stranger_hp_19',
        text: 'Vừa tắt điện thoại với ba xong thì đọc được thư bạn. Cảm ơn bạn đã nhắc nhở điều thiêng liêng này.',
        isHidden: false,
        createdAt: new Date(now - hour * 4).toISOString(),
        heartsCount: 9
      }
    ],
    createdAt: new Date(now - hour * 15).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-06',
    authorDevice: 'dev_stranger_bmt_06',
    nickname: 'Lạc lối tuổi 26',
    text: '26 tuổi, bạn bè đứa lập gia đình, đứa mua nhà mua xe, còn mình vừa nộp đơn nghỉ việc vì thấy kiệt quệ và mất phương hướng. Đôi khi thấy mình như con thuyền giữa biển sương mù, không la bàn, không hải đăng. Nhưng hôm nay mình quyết định cho phép bản thân nghỉ ngơi 1 tháng. Chậm lại một chút để lắng nghe chính mình.',
    mood: 'Lo âu',
    topic: 'Bản thân',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 1,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 98,
    heartsCount: 41,
    replies: [
      {
        id: 'reply-s06-1',
        bottleId: 'sample-bottle-06',
        authorDevice: 'dev_stranger_bd_22',
        text: 'Đừng so sánh timeline của mình với người khác bạn ơi. Mỗi bông hoa nở vào một mùa riêng. Tận hưởng kỳ nghỉ nhé!',
        isHidden: false,
        createdAt: new Date(now - hour * 2).toISOString(),
        heartsCount: 16
      }
    ],
    createdAt: new Date(now - hour * 9).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-07',
    authorDevice: 'dev_stranger_nt_07',
    nickname: 'Sóng Biển Nha Trang',
    text: 'Sáng nay dậy sớm ngắm bình minh trên bãi biển Nha Trang. Tiếng sóng vỗ bờ cát rì rào như đang thì thầm: "Mọi chuyện rồi sẽ qua thôi". Gửi một chút hương vị biển xanh mặn mòi và ánh nắng ban mai ấm áp này vào chai thuỷ tinh. Mong người nhận được sẽ thấy lòng mình nhẹ nhõm như bọt sóng trắng.',
    mood: 'Bình yên',
    topic: 'Tâm sự',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 3,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 320,
    heartsCount: 68,
    replies: [
      {
        id: 'reply-s07-1',
        bottleId: 'sample-bottle-07',
        authorDevice: 'dev_stranger_hn_01',
        text: 'Cảm ơn tia nắng sớm từ Nha Trang. Đọc thư bạn giữa mùa đông Hà Nội thấy ấm áp hơn nhiều.',
        isHidden: false,
        createdAt: new Date(now - hour * 1).toISOString(),
        heartsCount: 11
      }
    ],
    createdAt: new Date(now - hour * 7).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-08',
    authorDevice: 'dev_stranger_pq_08',
    nickname: 'Hòn Đảo Bình Yên',
    text: 'Mình vừa tha thứ cho một người từng làm tổn thương mình sâu sắc. Không phải vì họ xứng đáng, mà vì mình xứng đáng được bình yên. Giữ hận thù trong lòng giống như tự uống thuốc độc rồi mong người khác chịu đau. Thả chiếc chai này trôi đi, cũng là thả trôi quá khứ. Chào tương lai tươi sáng!',
    mood: 'Bình yên',
    topic: 'Bản thân',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 1,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 230,
    heartsCount: 54,
    replies: [
      {
        id: 'reply-s08-1',
        bottleId: 'sample-bottle-08',
        authorDevice: 'dev_stranger_sg_02',
        text: 'Bạn thật dũng cảm và kiên cường. Tự do thực sự bắt đầu từ khoảnh khắc buông bỏ này.',
        isHidden: false,
        createdAt: new Date(now - hour * 4).toISOString(),
        heartsCount: 14
      }
    ],
    createdAt: new Date(now - hour * 20).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-09',
    authorDevice: 'dev_stranger_dn_09',
    nickname: 'Nụ Cười Đà Nẵng',
    text: 'Hôm nay mình nhận được kết quả phỏng vấn việc làm sau 3 tháng rải hồ sơ liên tục. Mình đã đậu rồi! Viết chiếc thư này gửi vào đại dương để chia sẻ niềm vui giản dị với một người xa lạ. Đừng bỏ cuộc nhé, cánh cửa này khép lại thì cánh cửa khác rộng lớn hơn đang mở ra đón bạn đấy!',
    mood: 'Vui',
    topic: 'Công việc',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 1,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 110,
    heartsCount: 42,
    replies: [
      {
        id: 'reply-s09-1',
        bottleId: 'sample-bottle-09',
        authorDevice: 'dev_stranger_hue_03',
        text: 'Chúc mừng bạn thật nhiều! Xin vía may mắn và năng lượng tích cực này nhé!',
        isHidden: false,
        createdAt: new Date(now - hour * 2).toISOString(),
        heartsCount: 15
      }
    ],
    createdAt: new Date(now - hour * 5).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-10',
    authorDevice: 'dev_stranger_cm_10',
    nickname: 'Mũi Cà Mau',
    text: 'Cà Mau hôm nay mưa trắng trời rừng đước. Ngồi nghe mưa rơi trên mái tôn, tự hỏi bản thân những năm qua sống vì điều gì. Có phải chúng ta mải mê làm hài lòng người khác mà quên mất ước mơ thời thơ ấu? Ước mơ của bạn là gì? Bạn còn theo đuổi nó không?',
    mood: 'Buồn',
    topic: 'Bản thân',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 0,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 340,
    heartsCount: 28,
    replies: [],
    createdAt: new Date(now - hour * 16).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-11',
    authorDevice: 'dev_stranger_hl_11',
    nickname: 'Cánh Buồm Hạ Long',
    text: 'Đang lênh đênh trên vịnh Hạ Long trong ánh hoàng hôn tím ngắt. Non nước hữu tình khiến mọi muộn phiền vụn vặt bỗng trở nên nhỏ bé vô cùng. Mong bạn dù đang ở đâu, bận rộn thế nào, cũng có thể dành cho mình một khoảng trời rộng mở để thở sâu và cảm nhận vẻ đẹp của cuộc đời.',
    mood: 'Bình yên',
    topic: 'Tâm sự',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 0,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 155,
    heartsCount: 39,
    replies: [],
    createdAt: new Date(now - hour * 11).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-12',
    authorDevice: 'dev_stranger_hd_12',
    nickname: 'Bến Đỗ Bình Yên',
    text: 'Gia đình mình vừa trải qua một đợt biến cố lớn. Có những lúc tưởng chừng như không gượng dậy nổi. Nhưng khi nhìn thấy bố mẹ vẫn nắm chặt tay nhau vượt qua khó khăn, mình hiểu gia đình chính là bến đỗ bình yên nhất. Gửi lời chúc sức khoẻ và bình an đến tất cả gia đình trên thế giới.',
    mood: 'Bình yên',
    topic: 'Gia đình',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 0,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 80,
    heartsCount: 31,
    replies: [],
    createdAt: new Date(now - hour * 22).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-13',
    authorDevice: 'dev_stranger_qn_13',
    nickname: 'Chiến binh bàn học',
    text: 'Hôm nay làm bài thi thử tiếng Anh điểm kém hơn lần trước nhiều, thấy tự trách bản thân kinh khủng. Nhưng thầy giáo bảo: "Thất bại trong lúc luyện tập là món quà để con không vấp ngã ở trận chiến thật". Lau nước mắt và làm lại đề khác thôi. Quyết không bỏ cuộc!',
    mood: 'Lo âu',
    topic: 'Áp lực thi cử',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 0,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 60,
    heartsCount: 33,
    replies: [],
    createdAt: new Date(now - hour * 14).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-14',
    authorDevice: 'dev_stranger_tg_14',
    nickname: 'Kẻ Lữ Hành Sông Tiền',
    text: 'Chuyến phiêu lưu của chiếc chai thuỷ tinh này bắt đầu từ bờ biển Tiền Giang. Chiếc chai này là thư hành trình, mỗi người nhận hãy viết một dòng nhắn nhủ rồi thả nó tiếp tục trôi đi nhé. Điểm dừng chân thứ nhất: Chúc bạn luôn giữ được sự tò mò và lòng nhân ái với thế giới!',
    mood: 'Vui',
    topic: 'Tâm sự',
    mode: 'journey',
    status: 'drifting',
    hopsCount: 2,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 410,
    heartsCount: 57,
    replies: [],
    createdAt: new Date(now - hour * 48).toISOString(),
    expiresAt: new Date(now + day * 60).toISOString()
  },
  {
    id: 'sample-bottle-15',
    authorDevice: 'dev_stranger_lc_15',
    nickname: 'Đỉnh Mây Fansipan',
    text: 'Đứng trên đỉnh Fansipan mây bồng bềnh dưới chân. Gió lạnh buốt nhưng tâm hồn lại cháy bỏng một cảm giác tự do khôn cùng. Nếu bạn đang cảm thấy bế tắc trong căn phòng 4 bức tường, hãy bước ra ngoài hít thở khí trời. Thế giới này còn biết bao điều tuyệt diệu chờ bạn khám phá.',
    mood: 'Vui',
    topic: 'Bản thân',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 0,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 195,
    heartsCount: 44,
    replies: [],
    createdAt: new Date(now - hour * 13).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  },
  {
    id: 'sample-bottle-16',
    authorDevice: 'dev_stranger_pt_16',
    nickname: 'Bóng lưng thầm lặng',
    text: 'Có ai từng yêu thầm một người suốt 5 năm trời mà không dám thổ lộ như mình không? Mỗi ngày chỉ dám nhìn bóng lưng từ phía sau, biết người ấy thích uống trà sữa gì, hay nghe bài hát nào. Ngày mai người ấy đi du học rồi. Thả chiếc chai này như một lời tạm biệt thầm kín gửi vào đại dương bao la.',
    mood: 'Cô đơn',
    topic: 'Tình cảm',
    mode: 'normal',
    status: 'drifting',
    hopsCount: 0,
    allowFar: true,
    allowShare: true,
    isSensitive: false,
    distanceNauticalMiles: 250,
    heartsCount: 46,
    replies: [],
    createdAt: new Date(now - hour * 17).toISOString(),
    expiresAt: new Date(now + day * 30).toISOString()
  }
];

db.bottles = [...userBottles, ...sampleBottles];
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
console.log('Successfully synced sample bottles into database.json. Total bottles:', db.bottles.length);
