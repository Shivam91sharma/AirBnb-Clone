"""Curated house / interior photos (Unsplash) used by the seed data.

Each listing gets one hero photo that matches its category, followed by interior shots,
so cards show real-looking homes instead of random landscapes.
To change a photo, just edit an ID below; the frontend also falls back to a placeholder
if any URL fails to load.
"""

def u(photo_id: str, w: int = 1200) -> str:
    return f"https://images.unsplash.com/photo-{photo_id}?auto=format&fit=crop&w={w}&q=70"

# Hero (exterior / signature) photos by category
HERO = {
    "Beachfront": ["1499793983690-e29da59ef1c2", "1520250497591-112f2f40a3f4", "1571896349842-33c89424de2d"],
    "Cabins": ["1449158743715-0a90ebb6d2d8", "1510798831971-661eb04b3739", "1587061949409-02df41d5e562"],
    "Amazing views": ["1570077188670-e3a8d69ac5ff", "1613490493576-7fde63acd811", "1580587771525-78b9dba3b914"],
    "Countryside": ["1568605114967-8130f3a36994", "1570129477492-45c003edd2be", "1480074568708-e7b720bb3f09"],
    "Tiny homes": ["1518780664697-55e3ad937233", "1542718610-a1d656d1884c", "1449844908441-8829872d2607"],
    "Design": ["1564013799919-ab600027ffc6", "1600585154340-be6161a56a0c", "1512917774080-9991f1c4c750"],
    "Lakefront": ["1470770841072-f978cf4d019e", "1439066615861-d1af74d74000", "1523217582562-09d0def993a6"],
    "Islands": ["1506929562872-bb421503ef21", "1573843981267-be1999ff37cd", "1540541338287-41700207dee6"],
    "Trending": ["1600596542815-ffad4c1539a9", "1545324418-cc1a3fa10c00", "1566073771259-6a8506099945"],
}

# Interior shots shared across listings (living rooms, bedrooms, kitchens)
INTERIOR = [
    "1502672260266-1c1ef2d93688", "1505691938895-1758d7feb511", "1560448204-e02f11c3d0e2",
    "1484154218962-a197022b5858", "1493809842364-78817add7ffb", "1540518614846-7eded433c457",
    "1522708323590-d24dbb6b0267", "1600607687939-ce8a6c25118c", "1556911220-bff31c812dba",
    "1582719478250-c89cae4dc85b", "1560185007-cde436f6a4d0", "1536376072261-38c75010e6c9",
]


def photos_for(index: int, category: str, count: int = 5) -> list[str]:
    heroes = HERO.get(category, HERO["Trending"])
    ids = [heroes[index % len(heroes)]]
    # a second exterior-style shot keeps the gallery varied, then interiors rotated per listing
    ids.append(heroes[(index + 1) % len(heroes)] if index % 2 else INTERIOR[(index * 3) % len(INTERIOR)])
    k = 0
    while len(ids) < count:
        cand = INTERIOR[(index * 5 + k) % len(INTERIOR)]
        k += 1
        if cand not in ids:
            ids.append(cand)
    return [u(i) for i in ids]
