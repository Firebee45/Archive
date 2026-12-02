-- SQLite archive listing database. Markdown fields stay as text; list fields use JSON text.
CREATE TABLE IF NOT EXISTS archive_listings (
    id TEXT NOT NULL PRIMARY KEY,
    title TEXT NOT NULL,
    cover TEXT NOT NULL,
    credits TEXT,
    version TEXT NOT NULL,
    tags TEXT NOT NULL,
    description TEXT NOT NULL,
    features TEXT,
    downsides TEXT,
    notes TEXT,
    gallery TEXT,
    downloads TEXT NOT NULL,
    model TEXT
);

INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-cart-fls', 'SSF Cart FLS V1.0', 'Archive/data/images/area_render_112.png', '- Porky Minch: Suggesting a Binary Search approach to checking to improve speed', 'Java', '["SSF","Storage","Cart"]', 'Sorts carts based on signal strength equivalent fill level.', '- Size: 11 x 10 x 21 (2,310)
- No redstone
- Output is not in sequence, due to a combination of keeping it compact and minor directional components some of the outputs are miss ordered eg 1, 3, 2, 4, 5, 7, 6…. These can be rerouted but requires more space.', '- **CAN NOT BE ROTATED AT ALL** Check sign in schematic by the input for direction indicator
- Gold heavy
- Can only handle carts in 118gt or more internals, please note this is due to some extremely specific edge cases so if it''s not super critical it''s perfect or it won''t be used for long periods of time it can run at 98gt just note it won''t be fully reliable', 'Testing: 30 sorters running in parallel with random inputs of carts 0 - 15 fill level exactly spaced 118gt apart with an external source to verify outputs 1,000,000 carts tested in total with no faults, (ran for 3 - 4 hours straight). Hopper carts must be locked before entering the system.', '["Archive/data/images/area_render_112.png","Archive/data/images/area_render_111_.png"]', '[{"text":"SSF Cart Fill Level Sorter 0 - 15.litematic","filepath":"Archive/data/downloads/litematic/SSF Cart Fill Level Sorter.litematic"}]', '["Archive/data/models/SSF_Cart_Fill_Level_Sorter.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-isempty', 'SSF Cart IsEmpty V1.0', 'Archive/data/images/area_render_85_.png', NULL, 'Java', '["SSF","Storage","Cart"]', 'Sorts carts depending if they are empty or not.', NULL, NULL, NULL, NULL, '[]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-isempty2', 'SSF Cart IsEmpty V2.0', 'Archive/data/images/area_render_100_.png', NULL, 'Java', '["SSF","Storage","Cart"]', 'Sorts carts depending if they are empty or not.', NULL, NULL, NULL, NULL, '[]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-64gt-clock', 'SSF 64gt Clock V1.0', 'Archive/data/images/area_render_119_.png', NULL, 'Java', '["SSF","Storage","Cart"]', 'A clock that outputs a signal every 64gt (3.2 seconds).', NULL, NULL, NULL, '["Archive/data/images/area_render_119_.png"]', '[]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-400gt-clock', 'SSF 400gt Clock V1.0', 'Archive/data/images/area_render_120_.png', NULL, 'Java', '["SSF","Storage","Cart"]', 'A clock that outputs a signal every 400gt (20 seconds).', NULL, '- Big
- 1 extra entity
- Uses counter', NULL, '["Archive/data/images/area_render_120_.png"]', '[{"text":"400gt clock.litematic","filepath":"Archive/data/downloads/litematic/400gt clock.litematic"}]', '["Archive/data/models/400gt_clock.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-cart-checkers', 'SSF Cart fill level Checkers V1.0', 'Archive/data/images/area_render_114_.png', NULL, 'Java', '["SSF","Storage","Cart"]', 'Sorts carts with a fill level greater than or equal to the target.', '- Speeds
- 15-1     84 gt
- 15-2     50 gt
- 15-3     47 gt
- 15-4     50 gt
- 15-5     171 gt
- 15-6     55 gt
- 15-7     65 gt
- 15-8     79 gt
- 15-9     45 gt
- 15-10    79 gt
- 15-11    64 gt
- 15-12    49 gt
- 15-13    50 gt
- 15-14    51 gt
- 15-15    81 gt', NULL, 'These are directional due to how momentum is transferred when snapping to a rail in the opposite direction. For all checkers except **15-1**, the green output must face **North** or **East**. **15-1** cannot be rotated and its green output must face **East**. Each checker runs at its own speed. The values below are measured in **game ticks (gt)** and represent the minimum time between carts. Any interval greater than the minimum also works.', '["Archive/data/images/area_render_114_.png"]', '[]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-boat-sorter', '8gt Boat Sorter V1.0', 'Archive/data/images/area_render_128_.png', NULL, 'Bedrock', '["Storage","Non-Stackable"]', 'Sorts boats separately depending on seating positions.', '- Size: 4 x 9 x 4 (144)
- 8gt (hopper speed - 9,000 items/h)
- Non boat item proof*
- Can be FHL
- No non sorted buffer', '- **Locational** only works from 256 - 1023, 4096 - 16383, 65536 - 262143 and every other power of two after that.
- Can not handle items such as liquids, tnt, tridents, arrows, splash/lingering portions, sheers, flint and steal, brushes and any other items that have an iteration with dispensers with the exception of things like carts.
- 3 entities', 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download.', '["Archive/data/images/area_render_128_.png"]', '[{"text":"8gt Boat Sorter V1.mcstructure","filepath":"Archive/data/downloads/structure/8gt Boat Sorter V1.mcstructure"},{"text":"8gt Boat Sorter V1.mcworld","filepath":"Archive/data/downloads/be-world/8gt Boat Sorter V1.mcworld"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-item-sets', 'Test Item Sets V1.0', 'Archive/data/images/area_render_122_.png', '- The Advanced Automation Server: For providing an older copy of the server for data collection.  [Advanced Automation Discord](https://discord.gg/GxVNXwg)

- The Amelix Server: For providing a copy of the server for data collection.  [Amelix Discord](https://discord.gg/FabqwVzgyD)

- The HermitCraft Server: For providing a copy of the season 9 server for data collection.  [HermitCraft site](https://hermitcraft.com)

- Big Citrus Fruit: For helping in data collection and management. [YouTube](https://www.youtube.com/channel/UCAElPA5fk8UhVQD4raVvAfQ)', 'Bedrock', '["Storage","Misc"]', 'Several sets of servers with items for testing.', NULL, NULL, '| File Name                           | Total Items | Non-Stackable | Unique Types |
|-------------------------------------|-------------|---------------|--------------|
|-------------------------------------|-------------|---------------|--------------|
| Item Set - Advanced Automation      | 4,698,371   | 2,131         | 743          |
| Item Set - Amelix                   | 4,615,707   | 4,087         | 722          |
| Item Set - Bulk + Random            | 2,341,989   | 2,858         | 657          |
| Item Set - Bulk                     | 2,550,275   | 1,475         | 51           |
| Item Set - HermitCraft              | 1,179,600   | 2,169         | 900          |
| Item Set - Nonstackable             | 16,635      | 16,552        | 139          |
| Item Set - Random                   | 620,591     | 953           | 757          |
| Item Set - Splitter Output          | 211,096     | 1,475         | 570          |
|-------------------------------------|-------------|---------------|--------------|
| GRAND TOTAL                         | 16,234,264  | 31,700        |              |
|-------------------------------------|-------------|---------------|--------------|

MOST COMMON ITEMS OVERALL

| Name                        | Amount    | Name                        | Amount  |
|-----------------------------|-----------|-----------------------------|---------|
|-----------------------------|-----------|-----------------------------|---------|
| 1. minecraft:end_stone      | 2,124,424 | 17. minecraft:sand          | 175,050 |
| 2. minecraft:stone          | 1,634,116 | 18. minecraft:nether_brick  | 157,788 |
| 3. minecraft:netherrack     | 1,447,763 | 19. minecraft:sandstone     | 150,197 |
| 4. minecraft:gunpowder      | 957,417   | 20. minecraft:deepslate     | 146,806 |
| 5. minecraft:snow           | 770,099   | 21. minecraft:bone_block    | 145,452 |
| 6. minecraft:string         | 683,048   | 22. minecraft:gray_concrete | 139,255 |
| 7. minecraft:cobblestone    | 570,854   | 23. minecraft:cobbled_deep  | 139,087 |
| 8. minecraft:dirt           | 416,675   | 24. minecraft:iron_block    | 119,483 |
| 9. minecraft:bamboo_planks  | 324,050   | 25. minecraft:blackstone    | 119,294 |
| 10. minecraft:hay_block     | 306,890   | 26. minecraft:grass_block   | 114,808 |
| 11. minecraft:stick         | 237,829   | 27. minecraft:obsidian      | 113,768 |
| 12. minecraft:gravel        | 237,247   | 28. minecraft:ice           | 110,619 |
| 13. minecraft:shulker_shell | 226,688   | 29. minecraft:diorite       | 108,742 |
| 14. minecraft:sugar_cane    | 200,103   | 30. minecraft:grass         | 108,644 |
| 15. minecraft:emerald_block | 188,189   | 31. minecraft:soul_sand     | 108,013 |
| 16. minecraft:ink_sac       | 187,338   | 32. minecraft:firework_rock | 104,729 |', '["Archive/data/images/area_render_122_.png"]', '[{"text":"Item Set - Advanced Automation.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Advanced Automation.mcstructure"},{"text":"Item Set - Advanced Automation.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Advanced Automation.mcstructure"},{"text":"Item Set - Amelix.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Amelix.mcstructure"},{"text":"Item Set - Bulk + Random.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Bulk + Random.mcstructure"},{"text":"Item Set - Bulk.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Bulk.mcstructure"},{"text":"Item Set - HermitCraft.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Hermit Craft.mcstructure"},{"text":"Item Set - Nonstackable.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Nonstackable.mcstructure"},{"text":"Item Set - Random.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Random.mcstructure"},{"text":"Item Set - Splitter Output.mcstructure","filepath":"Archive/data/downloads/structure/Item Set - Splitter Output.mcstructure"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-disc-sorter', '8gt Disc Sorter V1.0', 'Archive/data/images/area_render_131_.png', '- Xeno: for the ss dropper bolt logic, modified by me', 'Bedrock', '["Storage","Non-Stackable"]', 'Sorts discs based on their signal strength.', '- 8gt (hopper speed - 9,000 items/h)
- Enrityless when not funning
- Can be FHL', '- Has to be chunk aligned', 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download.', '["Archive/data/images/area_render_131_.png"]', '[{"text":"8gt Disc Sorter V1.mcstructure","filepath":"Archive/data/downloads/structure/8gt Disc Sorter V1.mcstructure"},{"text":"8gt Disc Sorter V1.mcworld","filepath":"Archive/data/downloads/be-world/8gt Disc Sorter V1.mcworld"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-liquid-sorter', '8gt Disc Sorter V1.0', 'Archive/data/images/area_render_129_.png', '- KaiRyu: for the original setup for snow sorting', 'Bedrock', '["Storage","Non-Stackable"]', 'Sorts Lava, water and powdered snow.', '- 8gt (hopper speed - 9,000 items/h)
- Can be FHL', '- Piston (used to detect snow)', 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download.', '["Archive/data/images/area_render_129_.png"]', '[{"text":"8gt Liquid Sorter V1.mcstructure","filepath":"Archive/data/downloads/structure/8gt Liquid Sorter V1.mcstructure"},{"text":"8gt Liquid Sorter V1.mcworld","filepath":"Archive/data/downloads/be-world/8gt Liquid Sorter V1.mcworld"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-ss-box-sorter', '8gt Signal Strength Box Sorter V1.0', 'Archive/data/images/area_render_134_.png', '- Xeno: for the ss dropper bolt logic, modified by me', 'Bedrock', '["Storage","Non-Stackable"]', 'Sorts boxes based on their SS fill level.', '- 8gt (hopper speed - 9,000 items/h)
- Can be FHL', '- Has to be chunk aligned', 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download.', '["Archive/data/images/area_render_134_.png"]', '[{"text":"8gt Signal Strength Box Sorter V1.mcstructure","filepath":"Archive/data/downloads/structure/8gt Signal Strength Box Sorter V1.mcstructure"},{"text":"8gt Signal Strength Box Sorter V1.mcworld","filepath":"Archive/data/downloads/be-world/8gt Signal Strength Box Sorter V1.mcworld"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-50-furnace-array', '50 Furnace Array V1.0', 'Archive/data/images/area_render_135_.png', NULL, 'Bedrock', '["Storage","Peripherals","Misc"]', 'Smelts items 2x hopper speed.', '- Handles any fuel
- clean inputs and outputs
- 2x hopper speed (18,000 items/h)', '- Should to be chunk aligned', 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download.', '["Archive/data/images/area_render_135_.png"]', '[{"text":"50 Furnace Array V1.mcstructure","filepath":"Archive/data/downloads/structure/50 Furnace Array V1.mcstructure"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-hex-packet-reader', 'Hex Packet Reader V1.0', 'Archive/data/images/area_render_126_.png', NULL, 'Bedrock', '["Storage","Encoded","Box Processing"]', 'Reads music discs in boxes and outputs the redsonte signal.', '- 8gt per disc read
- Can be FHL
- Reloads packet
- Entityless when not running', '- No auto read it needs a "read box signal"', 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download.', '["Archive/data/images/area_render_126_.png"]', '[{"text":"Hex Packet Reader V1.mcstructure","filepath":"Archive/data/downloads/structure/Hex Packet Reader V1.mcstructure"},{"text":"Hex Packet Reader V1.mcworld","filepath":"Archive/data/downloads/be-world/Hex Packet Reader V1.mcworld"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-fls', '8gt Fill Level Sorter V1.0', 'Archive/data/images/area_render_130_.png', NULL, 'Bedrock', '["Storage","Box Processing"]', 'Splits boxes into full, part full and empty.', '- 8gt (hopper speed - 9,000 items/h)
- Can be FHL', '- Full output as a buffer', 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download.', '["Archive/data/images/area_render_130_.png"]', '[{"text":"8gt Fill Level Sorter V1.mcstructure","filepath":"Archive/data/downloads/structure/8gt Fill Level Sorter V1.mcstructure"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-8-encoder', '8 Bit Item to Binary Encoder V2.0', 'Archive/data/images/area_render_127_.png', NULL, 'Bedrock', '["Storage","Encoded"]', 'Encodes an item into a set 8 bit code', '- Size = 29 x 9 x 8 (Volume 2088)
- Bit groups [ 2, 3, 3 ]
- FHL (no global)
- Safety features, if any of these trigger the input locks itself
  - Dry fire protection and warning
  - Cart not returned
  - Chests not reset
  - Cart blocker items not returned
  - Box not broken
- Entityless when not running
- Auto and manual code clear (auto clears at the start of the next box to be encoded)
- “Ready to encode” signal / light
- Clean UI', NULL, 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download.', '["Archive/data/images/area_render_127_.png"]', '[{"text":"8bit Item to Binary V2.mcstructure","filepath":"Archive/data/downloads/be-world/8bit Item to Binary V2.mcworld"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-imyssc', 'IMYSSC Main Storage V1.2', 'Archive/data/images/area_render_132_.png', '- Prepusio: For the chest hall used.  [Original post](https://discord.com/channels/764146345161392178/1294393364975849522/1297732450184859685)', 'Bedrock', '["Storage","Main Storage"]', 'This storage is aimed at the more casual player.', '- Fast unloading via Var UA
- Chest hall, bulk and overflow storage
- 50 Furnace array
- Hopper locking (not FHL)', '- Has to be chunk aligned
- Bulk box collection isn''t fully slice preserving', 'When loading the structure the sorter will break in many places. Please ensure it''s chunk aligned and fixed according to the world download. The structure is mainly there to be used to make a holoprint or strcutura', '["Archive/data/images/area_render_132_.png","Archive/data/images/area_render_133_.png"]', '[{"text":"IMYSSC Main Storage V1.2.mcworld","filepath":"Archive/data/downloads/be-world/IMYSSC Main Storage V1.2.mcworld"},{"text":"IMYSSC Main Storage V1.2.mcstructure","filepath":"Archive/data/downloads/structure/IMYSSC Main Storage V1.2.mcstructure"}]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-cart-yeeter-1', 'Bubble Elevator Cart Yeeter V1.0', 'Archive/data/images/area_render_138_.png', '- AdiLs_h: Main inspiration.  [Original post](https://discord.com/channels/764146345161392178/1330287414266167469/1330291929929486438)', 'Bedrock', '["Storage","Cart Tech"]', 'A Cart Unloader that kills carts to unload instantly', NULL, '- Has carts can only be input at around a 14gt interval', 'Activator rail is only needed for hopper carts', '["Archive/data/images/area_render_138_.png","Archive/data/images/area_render_139_.png"]', '[]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-cart-yeeter-2', '8gt Bubble Elevator Cart Yeeter V1.0', 'Archive/data/images/area_render_140_.png', '- AdiLs_h: Main inspiration.  [Original post](https://discord.com/channels/764146345161392178/1330287414266167469/1330291929929486438)', 'Bedrock', '["Storage","Cart Tech"]', 'A Cart Unloader that kills carts to unload instantly', NULL, NULL, 'Activator rail is only needed for hopper carts', '["Archive/data/images/area_render_140_.png","Archive/data/images/area_render_141_.png"]', '[]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('be-cart-yeeter-3', '8gt Cart Yeeter V1.0', 'Archive/data/images/area_render_137_.png', '- AdiLs_h: Main inspiration.  [Original post](https://discord.com/channels/764146345161392178/1330287414266167469/1330291929929486438)', 'Bedrock', '["Storage","Cart Tech"]', 'A Cart Unloader that kills carts to unload instantly', NULL, NULL, 'Activator rail is only needed for hopper carts', '["Archive/data/images/area_render_136_.png","Archive/data/images/area_render_137_.png"]', '[]', NULL);
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-8-bit-encoder', 'SSF - 8 Bit Encoder', 'Archive/data/images/area_render_12_.png', NULL, 'Java', '["SSF","Cart Tech","Encoded"]', 'An 8 bit  item encoder for SSF', '- Only two static entities when not running (locked hopper carts)
- Can be FHL
- Auto loops
- Auto stop
- Easy set across', '- 80-100 second encoding time
- Big
- Gold heavy', 'The encoder sends its output as a pulse per bit. It also needs a jump start due to how it’s intended to be used.', '["Archive/data/images/area_render_13_.png","Archive/data/images/area_render_12__1.png"]', '[{"text":"SSF_-_8_Bit_Encoder.litematic","filepath":"Archive/data/downloads/litematic/SSF_-_8_Bit_Encoder.litematic"}]', '["Archive/data/models/SSF_-_8_Bit_Encoder.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-dripstone-farm', 'SSF - Dripstone / Sulfur Farm', 'Archive/data/images/area_render_5_.png', NULL, 'java', '["SSF","Farm"]', 'A dripstone farm that is made for SSF', '- 1200/h
- works for sulfur spikes too but rates untested
- very little redstone', '- 4 entitles when not running and ~100 when running
- needs 2 trident drowned
- fairly big', NULL, '["Archive/data/images/area_render_5__1.png"]', '[{"text":"SSF_Dripstone_-_Sulfur_Farm_1.2k.litematic","filepath":"Archive/data/downloads/litematic/SSF_Dripstone_-_Sulfur_Farm_1.2k.litematic"},{"text":"SSF_Dripstone_-_Sulfur_Farm_1.2k.zip","filepath":"Archive/data/downloads/je-world/SSF_Dripstone_-_Sulfur_Farm_1.2k.zip"}]', '["Archive/data/models/SSF_Dripstone_-_Sulfur_Farm_1.2k.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-cart-mis', 'SSF - MIS', 'Archive/data/images/area_render_25_.png', NULL, 'java', '["SSF","Storage","Cart Tech"]', 'An item sorter that sorts items into predefined categories for SSF', '- Easy access to item categories for future modifications
- Stacked cart compatible
- Minimal hopper/cart pre-filling
- Decently fast ¹
- Expandable ²', '- Gold heavy
- Static entities
- No hopper locking by default', '¹ Sorting speed depends on several factors, including the size of the sorter and how far along the line an item needs to travel. In the examples provided, the best-case scenario sorts approximately 8,000 items per hour, while the absolute worst-case scenario sorts 73 items per hour. This is due to the time required for the minecart to complete a full cycle through the sorter. In the best case, a full stack of 64 items is sorted into the first category, with each sort taking 571gt. In the worst case, only a single item is sorted into the final category each cycle, increasing the sorting time to 980gt per sort.
² As mentioned above, sorting speed decreases as the sorter grows longer. While the design is expandable, excessively increasing its length will noticeably reduce throughput.

Two versions are available: player input and playerless input.', '["Archive/data/images/area_render_26_.png","Archive/data/images/area_render_25__1.png"]', '[{"text":"SSF_MIS_-_Player_Input.litematic","filepath":"Archive/data/downloads/litematic/SSF_MIS_-_Player_Input.litematic"},{"text":"SSF_MIS_-_Playerless_Input.litematic","filepath":"Archive/data/downloads/litematic/SSF_MIS_-_Playerless_Input.litematic"}]', '["Archive/data/models/SSF_MIS_-_Player_Input.glb","Archive/data/models/SSF_MIS_-_Playerless_Input.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-merger', 'SSF - Merger', 'Archive/data/images/area_render_147_.png', NULL, 'java', '["SSF","Storage","Cart","Encoded","Cart Tech"]', 'Merges two carts of the same item type together into the most full output', '- FHL
- 4x Merging per module
- Semi fill level sorted output', '- Gold heavy
- big
- kinda slow cart checking logic', 'ROTATION, this only works facing North or South in the schem its facing North', '["Archive/data/images/area_render_146_.png","Archive/data/images/area_render_147__1.png"]', '[{"text":"SSF_-_Cart_Merger_Slice.litematic","filepath":"Archive/data/downloads/litematic/SSF_-_Cart_Merger_Slice.litematic"}]', '["Archive/data/models/SSF_-_Cart_Merger_Slice.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-merger-array', 'SSF - Merger Array', 'Archive/data/images/area_render_44_.png', NULL, 'java', '["SSF","Storage","Cart","Encoded"]', 'Merges carts of the same item type to their most full output', '- FHL
- 4 Mergers
- Fill level sorted output
- Auto start
- Fill level optimised input', '- Gold heavy
- Can not be rotated
- Can not auto stop
- Can not recycle carts sent when all mergers are full
- 600 gt minimum input for pairs of carts', NULL, '["Archive/data/images/area_render_45_.png"]', '[{"text":"SSF_-_Cart_Merger_Array.litematic","filepath":"Archive/data/downloads/litematic/SSF_-_Cart_Merger_Array.litematic"}]', '["Archive/data/models/SSF_-_Cart_Merger_Array.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-most-full-checker', 'SSF - Most Full Checker', 'Archive/data/images/area_render_54_.png', NULL, 'java', '["SSF","Cart"]', 'Sorts pairs of carts into most full and least full signal strength equivalent fill level', '- Can only handle carts in 86gt+ internals
- Red output is most full output and that cart will be sent first.', '- Gold heavy
- Both carts being checked need to be checked at the same exact gt', 'ROTATION NOTE: This can be rotated in all 4 cardinal directions, however it will only work consistently if the carts are dropped into the starting tail from above with no X or Z velocity', '["Archive/data/images/area_render_54__1.png"]', '[{"text":"SSF_-_Cart_Most_Full.litematic","filepath":"Archive/data/downloads/litematic/SSF_-_Cart_Most_Full.litematic"}]', '["Archive/data/models/SSF_-_Cart_Most_Full.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('ssf-unstackable-remover', 'SSF - Unstackable Remover', 'Archive/data/images/area_render_143_.png', NULL, 'java', '["SSF","Storage","Cart"]', 'Removes unstackble items from carts of a single item type', '- Only works if the input cart has 1 unstackable', '- Gold heavy
- static entity', 'Input speed untested', '["Archive/data/images/area_render_143__1.png"]', '[{"text":"SSF_-_Unstackable_Remover.litematic","filepath":"Archive/data/downloads/litematic/SSF_-_Unstackable_Remover.litematic"}]', '["Archive/data/models/SSF_-_Unstackable_Remover.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('8x8x8-bamboo-farm', '8x8x8 Bamboo Farm', 'Archive/data/images/area_render_16_.png', NULL, 'Java', '["Farm","Crop","Plant"]', 'An 8x8x8 bamboo farm made for OneChunk', '- 713/h no walls, 760/h with walls on all 4 sides
- Built in boc loader
- On / off', '- Needs a disc for a timer so music can be hard when running', NULL, '["Archive/data/images/area_render_16_.png","Archive/data/images/area_render_17_.png"]', '[{"text":"8x8x8 Bamboo farm.litematic","filepath":"Archive/data/downloads/litematic/8x8x8 Bamboo farm.litematic"}]', '["Archive/data/models/8x8x8_Bamboo_farm.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('8x8x8-kelp-farm', '8x8x8 Kelp Farm', 'Archive/data/images/area_render_18__1.png', NULL, 'Java', '["Farm","Crop","Plant"]', 'An 8x8x8 kelp farm for OneChunk', '- 175/h
- 1 hopper', '- has a disc based timer so music can be heard when running', '2 sides need to have a hall behind them (in the case of Onechunk this is the world border)', '["Archive/data/images/area_render_18__1.png","Archive/data/images/area_render_19_.png"]', '[{"text":"8x8x8_Kelp_Farm.litematic","filepath":"Archive/data/downloads/litematic/8x8x8_Kelp_Farm.litematic"}]', '["Archive/data/models/8x8x8_Kelp_Farm.glb"]');
INSERT OR REPLACE INTO archive_listings (id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model) VALUES ('8x8x8-sugar-cane-farm', '8x8x8 Sugar Cane Farm', 'Archive/data/images/area_render_20_.png', NULL, 'Java', '["Farm","Crop","Plant"]', 'A sugar cane farm that was made for OneChunk', '- 43 sugar cane plants to be harvested
- No static entities
- Speed untested as of now', '- Not all sugar cane is collected 100% of the time', '2 walls are needed in the case of OneChunk this is the world border', '["Archive/data/images/area_render_20__1.png","Archive/data/images/area_render_18__2.png"]', '[{"text":"8x8x8_Sugar_Cane_Farm.litematic","filepath":"Archive/data/downloads/litematic/8x8x8_Sugar_Cane_Farm.litematic"}]', '["Archive/data/models/8x8x8_Sugar_Cane_Farm.glb"]');
