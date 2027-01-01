/* the ten leagues: real countries and cities, made-up clubs.
   str: strongest and weakest club; pay: wages; fee: what agents usually get; buy: how freely they spend on transfers;
   young: how often under-22s get on the pitch; coach: how fast players improve; fame: how a move there looks;
   permit: ability a foreigner needs; late: extra weeks their window stays open; office: what an office there costs a week; goal: how much more money is expected of an agency there, and how much dearer rooms and scouts are (set so that bots score about 80, 70 or 60 in their first season, see LEVELS); boss: kinds of owner;
   div: names of the first and second division, each with 12 clubs; city2: where the second one plays */
const LEAGUES={
  eng:{office:3.2,goal:6.6,name:'英格兰',str:[88,74],pay:1.5,fee:1,buy:.15,young:-.3,coach:1.2,permit:70,boss:['rich','rich','blunt','youth'],
    div:['英超','英冠'],city2:'莱斯特 德比 米德尔斯堡 普利茅斯 考文垂 斯托克 赫尔 普雷斯顿 诺维奇 伊普斯威奇 朴茨茅斯 雷丁',
    city:'伦敦 曼彻斯特 利物浦 伯明翰 利兹 纽卡斯尔 布里斯托 谢菲尔德 南安普敦 诺丁汉 布莱顿 桑德兰',first:'杰克 汤姆 哈里 乔治 奥利弗 查理 乔希 本 卢克 迈克尔 丹尼 瑞安',last:'沃克 哈里森 库珀 贝利 特纳 米切尔 霍尔 福斯特 格兰特 帕克 亨特 道森'},
  esp:{office:2.6,goal:5.4,name:'西班牙',str:[87,69],pay:1.1,fee:1.1,buy:.05,young:0,coach:1.2,fame:3,boss:['rich','tight','tight','youth'],
    div:['西甲','西乙'],city2:'萨拉曼卡 阿利坎特 穆尔西亚 巴利亚多利德 莱加内斯 赫塔费 卡塔赫纳 韦斯卡 阿尔梅里亚 加的斯 布尔戈斯 奥维耶多',
    city:'马德里 巴塞罗那 塞维利亚 瓦伦西亚 毕尔巴鄂 萨拉戈萨 马拉加 格拉纳达 希洪 维戈 帕尔马 科尔多瓦',first:'巴勃罗 阿尔瓦罗 马科斯 迭戈 哈维尔 塞尔希奥 伊万 鲁文 乌戈 马里奥 阿德里安 卡洛斯',last:'加西亚 莫雷诺 鲁伊斯 纳瓦罗 奥尔特加 桑切斯 罗梅罗 德尔加多 卡斯特罗 维加 索托 伊格莱西亚斯'},
  ger:{office:2.4,goal:3.8,name:'德国',str:[85,69],pay:1.1,fee:.8,buy:.05,young:.5,coach:1.25,boss:['youth','youth','blunt','tight'],
    div:['德甲','德乙'],city2:'杜塞尔多夫 基尔 波鸿 德累斯顿 卡尔斯鲁厄 马格德堡 帕德博恩 菲尔特 罗斯托克 比勒费尔德 布伦瑞克 奥格斯堡',
    city:'慕尼黑 柏林 多特蒙德 汉堡 科隆 法兰克福 斯图加特 莱比锡 不来梅 汉诺威 纽伦堡 美因茨',first:'卢卡斯 马克斯 菲利克斯 约纳斯 保罗 蒂姆 莱昂 尼克拉斯 法比安 尤利安 西蒙 马丁',last:'施密特 韦伯 贝克尔 霍夫曼 舍费尔 科赫 里希特 克莱因 沃尔夫 施罗德 诺伊曼 布劳恩'},
  ita:{office:2.6,goal:5.2,name:'意大利',str:[84,69],pay:1,fee:1.4,buy:0,young:-.5,coach:1.1,boss:['tight','tight','blunt','rich'],
    div:['意甲','意乙'],city2:'摩德纳 布雷西亚 比萨 卡利亚里 莱切 佩鲁贾 克雷莫纳 佩斯卡拉 萨勒诺 恩波利 特雷维索 卡塔尼亚',
    city:'米兰 罗马 都灵 那不勒斯 佛罗伦萨 博洛尼亚 热那亚 维罗纳 巴勒莫 巴里 威尼斯 乌迪内',first:'马可 卢卡 安德烈亚 洛伦佐 马泰奥 达维德 西莫内 费德里科 亚历山德罗 尼科洛 里卡多 托马索',last:'罗西 里奇 马里诺 格雷科 孔蒂 德卢卡 曼奇尼 科斯塔 乔丹诺 里佐 隆巴尔迪 莫雷蒂'},
  fra:{office:2,goal:2.8,name:'法国',str:[83,66],pay:.9,fee:1,buy:0,young:.4,coach:1.15,boss:['youth','tight','rich'],
    div:['法甲','法乙'],city2:'格勒诺布尔 昂热 卡昂 第戎 梅斯 南锡 亚眠 圣艾蒂安 勒阿弗尔 布雷斯特 洛里昂 克莱蒙',
    city:'巴黎 马赛 里昂 里尔 尼斯 波尔多 南特 雷恩 图卢兹 斯特拉斯堡 兰斯 蒙彼利埃',first:'泰奥 昂托万 朱尔 马蒂斯 纳坦 克莱芒 罗曼 巴蒂斯特 阿德里安 瓦朗坦 凯文 雨果',last:'马丁 杜邦 莫罗 洛朗 勒菲弗 鲁塞尔 富尼耶 吉拉尔 梅尔西耶 布朗 盖兰 法布尔'},
  ned:{office:1.5,goal:2.8,name:'荷兰',str:[77,61],pay:.75,fee:.9,buy:-.05,young:.7,coach:1.35,boss:['youth','youth','tight'],
    div:['荷甲','荷乙'],city2:'海伦芬 阿尔梅勒 埃门 登博斯 马斯特里赫特 代芬特尔 兹沃勒 福伦丹 莱顿 多德雷赫特 瓦尔韦克 锡塔德',
    city:'阿姆斯特丹 鹿特丹 埃因霍温 乌得勒支 海牙 格罗宁根 阿纳姆 布雷达 蒂尔堡 奈梅亨 恩斯赫德 阿尔克马尔',first:'达恩 森 布拉姆 吕克 耶勒 斯文 汤姆 蒂姆 巴斯 尼克 约里斯 鲁本',last:'德弗里斯 范登贝赫 巴克 扬森 维瑟 斯米特 迈耶尔 博斯 穆尔德 德赫罗特 克伊珀 彼得斯'},
  sau:{office:1.8,goal:1.4,name:'沙特',str:[76,62],pay:2,fee:.8,buy:-.15,young:-.3,coach:.6,fame:-16,late:3,boss:['rich','rich','blunt'],
    div:['沙特超','沙特甲'],city2:'纳季兰 萨卡卡 阿尔阿尔 哈夫吉 卡提夫 扎赫兰 海尔季 乌奈扎 比沙 达瓦德米 拉比格 朱拜勒',
    city:'利雅得 吉达 达曼 塔伊夫 布赖代 胡拜尔 艾卜哈 哈萨 泰布克 哈伊勒 吉赞 延布',first:'穆罕默德 阿卜杜拉 法赫德 萨利赫 哈立德 纳瓦夫 阿里 苏尔坦 图尔基 亚西尔 费萨尔 马吉德',last:'卡赫塔尼 加姆迪 沙赫拉尼 奥泰比 哈尔比 扎赫拉尼 穆泰里 多萨里 谢赫里 阿西里 祖拜迪 马利基'},
  jpn:{office:1.1,goal:1.8,name:'日本',str:[72,59],pay:.8,fee:.8,buy:-.05,young:.3,coach:1.05,boss:['youth','tight','blunt'],
    div:['日职联','日乙'],city2:'千叶 埼玉 冈山 熊本 长崎 大分 金泽 甲府 山形 秋田 松本 鹿儿岛',
    city:'东京 大阪 横滨 名古屋 神户 广岛 福冈 札幌 仙台 京都 静冈 新潟'},
  chn:{office:1.1,goal:1.4,name:'中国',str:[68,55],pay:1,fee:1.1,buy:.05,young:0,coach:.8,boss:['rich','tight','blunt'],
    div:['中超','中甲'],city2:'南京 苏州 昆明 南宁 济南 石家庄 沈阳 长春 合肥 南昌 福州 贵阳',
    city:'北京 上海 广州 深圳 成都 武汉 杭州 天津 青岛 大连 长沙 西安'},
  mys:{office:0.8,goal:.85,name:'马来西亚',str:[63,50],pay:.6,fee:1,buy:-.1,young:.3,coach:.8,boss:['tight','blunt','youth'],
    div:['大马超级','大马甲级'],city2:'太平 麻坡 峇株 居銮 山打根 斗湖 美里 诗巫 波德申 文冬 民都鲁 加影',
    city:'吉隆坡 槟城 柔佛 马六甲 怡保 古晋 亚庇 关丹 芙蓉 莎阿南 登嘉楼 亚罗士打',first:'阿兹兰 哈菲兹 法伊兹 沙菲克 伊尔凡 阿米尔 达尼尔 卡立 伊克巴 阿里夫',last:'阿都拉 哈密 拉曼 优素福 卡林 沙列 依布拉欣 苏莱曼 哈山 阿末'}
};

// how hard it is to start there
const LEVELS=[['容易',['mys','chn','sau']],['普通',['jpn','ned','fra','ger']],['困难',['ita','esp','eng']]];
// fame needed before you can do business in a league (find players there, offer yours to its clubs); your own country is always open
const OPEN_AT={mys:22,chn:24,jpn:27,ned:31,sau:31,fra:36,ita:40,ger:40,esp:44,eng:52};
// how a club plays, and the two skills that suits
const STYLES={
  ball:{name:'控球',needs:['tech','pass']},
  counter:{name:'快速反击',needs:['pace','shot']},
  press:{name:'高位逼抢',needs:['pace','body']},
  wall:{name:'稳守',needs:['def','body']},
  cross:{name:'两翼传中',needs:['pass','body']}
};
const HABIT={eng:'press',esp:'ball',ger:'press',ita:'wall',fra:'counter',ned:'ball',sau:'counter',jpn:'ball',chn:'cross',mys:'counter'};  // about half of a league's clubs play its usual way
const COACHES={
  young:{name:'敢用新人'},
  old:{name:'只信老将'},
  strict:{name:'严格'},
  friend:{name:'像朋友'},
  form:{name:'看状态用人'}
};
const SKILLS={pace:'速度',tech:'技术',pass:'传球',shot:'射门',def:'防守',body:'身体'},SKILLS_GK={pace:'反应',tech:'脚下',pass:'出球',shot:'扑救',def:'站位',body:'身体'};
const SKILL_BASE={GK:{shot:5,def:3,tech:-8,pass:-5},DF:{def:6,body:3,shot:-14,tech:-4},MF:{pass:5,tech:3,def:-5,shot:-4},FW:{shot:6,pace:3,def:-18,pass:-3}};
