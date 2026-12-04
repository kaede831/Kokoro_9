/* -------------------------
商品データ
------------------------- */

const shopProducts = {
ball_1: {
    name: "ボール ver.1",
    price: 10,
    image: "img/ball.png",
    earnCoin: 1
},

ball_2: {
    name: "ボール ver.2",
    price: 30,
    image: "img/ball_2.png",
    earnCoin: 1
},

ball_3: {
    name: "ボール ver.3",
    price: 30,
    image: "img/ball_3.png",
    earnCoin: 1
},

ball_4: {
    name: "ボール ver.4",
    price: 30,
    image: "img/ball_4.png",
    earnCoin: 1
},

doll_1: {
    name:"くまのぬいぐるみ ver.1",
    price: 50,
    image: "img/doll.png",
    earnCoin: 5
},

doll_2: {
    name:"くまのぬいぐるみ ver.2",
    price: 50,
    image: "img/doll_2.png",
    earnCoin: 5
},

doll_3: {
    name:"くまのぬいぐるみ ver.3",
    price: 50,
    image: "img/doll_3.png",
    earnCoin: 5
},

doll_4: {
    name:"くまのぬいぐるみ ver.4",
    price: 50,
    image: "img/doll_4.png",
    earnCoin: 5
},

food_1: {
    name: "いつものご飯",
    price: 0,
    image: "img/food_1.png",
    type: "food",
    hunger: 15,
    unlimited: true
},

food_2: {
    name: "栄養たっぷりご飯",
    price: 100,
    image: "img/food_2.png",
    type: "food",
    hunger: 20
},

food_3: {
    name: "高級なご飯",
    price: 200,
    image: "img/food_3.png",
    type: "food",
    hunger: 30
},

food_4: {
    name: "完全栄養食",
    price: 150,
    image: "img/food_4.png",
    type: "food",
    hunger: 15
},

treats_1: {
    name: "ビスケット",
    price: 300,
    image: "img/treats_1.png",
    type: "food",
    hunger: 5,
    affection: 5
},

treats_2: {
    name: "歯磨きガム",
    price: 300,
    image: "img/treats_2.png",
    type: "food",
    hunger: 5,
    affection: 3
},

treats_3: {
    name: "ジャーキー",
    price: 300,
    image: "img/treats_3.png",
    type: "food",
    hunger: 5,
    affection: 8
},

treats_4: {
    name: "キューブタイプ",
    price: 300,
    image: "img/treats_4.png",
    type: "food",
    hunger: 5,
    affection: 5
}
};

// 表示する順番を固定
const itemOrder = ["ball_1", "ball_2", "ball_3", "ball_4","doll_1","doll_2","doll_3","doll_4",
    "food_1","food_2","food_3","food_4","treats_1","treats_2","treats_3","treats_4"
];
