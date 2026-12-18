# 第六章「往外」的文字。全部是 ASCII（符號表 = 換行 + 可印出的 ASCII），英文，和第一、二章的資料一樣是船上的通訊。
# HEARD：太陽焦線上那個節點聽過的東西（一百年從地球漏出去的廣播、網路自己的基礎教材、它轉送過的信天翁號信標）。
#        relay(前文) 的狀態就是從這份算出來的；遊戲裡從來不整份給玩家看，只在 6-3 列出大小。
# ENCYCLOPEDIA：鴻雁號船上的百科（挑戰題「百科」的資料；6-2 送進網路的條目也出自這裡）。

import os
_B = ''.join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arecibo.txt')).read().split())   # 1974 年阿雷西博天文台送出的 1679 個脈衝（OEIS A248747），1 是有、0 是沒有
assert len(_B) == 1679 == 23 * 73
ARECIBO = '\n'.join(_B[i:i + 23].replace('1', '#').replace('0', ' ') for i in range(0, 1679, 23))   # 23 欄 × 73 列

# 網路自己的流量（外星的）：#R 路由（來源、目的、序號、內容），#Q 引用更早的訊息（一來一回 8.7 年），#A 很舊的存檔。
# 節點 01–0E 加上太陽焦線那一個（7F），十幾個。
ALIEN = '''#R 0E 7F 00 01 ?PROG
#R 7F 0E 00 01 =PROG
#R 01 7F 3A 2C > |:.|::|.:||:.|
#R 7F 0B 3A 2D > |:.|::|.:||:.|
#R 0B 7F 3A 2E =
#Q 0C 7F 4C1 <4C0 +8.7Y |::.|.::|
#Q 7F 0C 4C2 <4C1 +8.7Y |.::|::.|
#A 7F T-4812Y |.|..|...|.....|.......|
#A 7F T-1209Y |:|::|:::|
'''

PRIMES = ' '.join(str(n) for n in range(2, 300) if all(n % d for d in range(2, int(n ** .5) + 1)))

HEARD = '''. .. ... .... ..... ...... ....... ........ ......... ..........
1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20
''' + PRIMES + '''
1420405751
1420405751
''' + ALIEN + ALIEN + '#A 7F 1679\n' + ARECIBO + '\n' + '''This is London calling. Here is the news.
This is London calling. Here is the weather.
At the tone the time will be twelve hours exactly.
At the tone the time will be twelve hours and one minute.
CQ CQ CQ DE W1AW W1AW K
CQ CQ CQ DE JA1 JA1 K
The weather tomorrow is fine and dry. The weather tomorrow is fine and warm.
The weather in the north is fine. The weather in the south is rain.
And now the weather. And now the news. And now the music.
Good morning, children. Today we learn the planets.
Mercury is the first planet. Venus is the second planet. Earth is the third planet.
Mars is the fourth planet. Jupiter is the fifth planet. Saturn is the sixth planet.
Uranus is the seventh planet. Neptune is the eighth planet.
Jupiter is the largest planet. Mercury is the smallest planet.
The Moon goes around the Earth. The Earth goes around the Sun.
Very good, children. Say it again with me.
Jupiter is the largest planet. Jupiter is the largest planet.
Houston, Tranquility Base here. The Eagle has landed.
That's one small step for man, one giant leap for mankind.
Twinkle, twinkle, little star, how I wonder what you are.
Up above the world so high, like a diamond in the sky.
Ladies and gentlemen, the final score is two to one.
The final score is three to nothing. What a game.
Seven three one nine. Seven three one nine. Four four zero two. End of message.
Calling all stations. Calling all stations. This is a test.
This is only a test. Had this been a real emergency, you would have been told.
Here is the news. Prices went up again. The bridge is closed.
Here is the news. The launch was a success. The crew is well.
Here is the news. The first crewed ship has left for the outer planets. The ship is called Albatross.
Here is the news. Contact with Albatross has been lost. Communication failure, under investigation.
Here is the news. The second ship, Anser, has left Earth. Eight crew on board.
Thank you for listening. Good night.
Happy birthday to you. Happy birthday, dear Stella.
I love you. Come home soon. I love you too.
Dear Henry, the garden is fine. The children are well.
ALBATROSS BEACON . - - . - . - - . . - - . - . - - .
ALBATROSS BEACON . - - . - . - - . . - - . - . - - .
ANSER STATUS MET 11y 198d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 199d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 200d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 201d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 202d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 203d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
All systems normal.
'''

ENCYCLOPEDIA = '''ANSER SHIP ENCYCLOPEDIA, SMALL EDITION

SUN
The star at the centre of the solar system. It holds more than 99 percent of the mass of the system. Its light takes about 8 minutes to reach the Earth.

MERCURY
The first planet from the Sun and the smallest planet. A year on Mercury is 88 days.

VENUS
The second planet from the Sun. Its thick clouds trap heat, and it is the hottest planet.

EARTH
The third planet from the Sun. The only planet known to have life. It has one moon.

MOON
The only natural satellite of the Earth. It is about 384,400 km away.

MARS
The fourth planet from the Sun. It is red because of iron in its dust. It has two small moons, Phobos and Deimos.

ASTEROID BELT
A ring of rock and metal between Mars and Jupiter. Most of it is empty space.

JUPITER
The fifth planet from the Sun and the largest planet. It has more than 90 moons. The four largest are Io, Europa, Ganymede and Callisto.

EUROPA
A moon of Jupiter. Under its ice there is an ocean of salt water.

SATURN
The sixth planet from the Sun. Its rings are made of ice and rock.

URANUS
The seventh planet from the Sun. It rolls on its side.

NEPTUNE
The eighth planet from the Sun. It has the fastest winds in the solar system.

PLUTO
A dwarf planet beyond Neptune. It was called the ninth planet from 1930 to 2006.

KUIPER BELT
A ring of icy bodies beyond Neptune. Pluto is one of them.

HELIOPAUSE
The edge of the wind from the Sun, about 120 AU away. Beyond it is the space between the stars.

ASTRONOMICAL UNIT
The mean distance from the Earth to the Sun, about 150 million km. Written AU.

LIGHT YEAR
The distance light travels in one year, about 63,000 AU.

ALPHA CENTAURI
The nearest star system to the Sun, about 4.4 light years away. Light takes 8.7 years to go there and back.

GRAVITATIONAL LENS
A heavy body bends light that passes near it. Seen from far enough away, the Sun works as a lens. Its focus begins about 550 AU from the Sun, on the side opposite the star being watched.

HYDROGEN LINE
Radio light from cold hydrogen at 1420405751 Hz. It is the same everywhere in the universe.

PRIME NUMBER
A whole number greater than 1 that has no divisors but 1 and itself. 2, 3, 5, 7, 11, 13.

ARECIBO MESSAGE
A radio message sent from Earth in 1974. It is 1679 bits long. 1679 is 23 times 73, two primes, so it can be drawn as a picture.

INFORMATION
What a message tells you that you did not already know. It is measured in bits.

ENTROPY
The fewest bits a message can be written in, on average, if you know how its symbols are chosen.

COMPRESSION
Writing a message in fewer bits. A program that guesses the next symbol well can write the message in very few bits.

ARITHMETIC CODING
A way to write a message so that each symbol costs as many bits as it surprises the reader. A symbol that was easy to guess costs almost nothing.

IO
A moon of Jupiter. It has more volcanoes than any other body in the solar system.

GANYMEDE
A moon of Jupiter and the largest moon in the solar system. It is larger than the planet Mercury.

CALLISTO
A moon of Jupiter. Its old surface is covered with craters.

TITAN
A moon of Saturn and the second largest moon in the solar system. It has a thick air and lakes of methane.

ENCELADUS
A small moon of Saturn. Water shoots out of cracks near its south pole.

TRITON
The largest moon of Neptune. It goes around Neptune the wrong way.

CERES
A dwarf planet in the asteroid belt and the largest body in it.

PSYCHE
An asteroid in the asteroid belt. It may be made mostly of metal.

COMET
A small body of ice and dust. Near the Sun its ice turns to gas and it grows a tail.

OORT CLOUD
A cloud of icy bodies far beyond the Kuiper Belt. It may reach a quarter of the way to the nearest star.

PLANET NINE
A planet that some think lies far beyond Neptune. It has not been seen. Its pull may explain the orbits of some distant bodies.

PULSAR
A small dead star that turns very fast and sends a beam of radio light. Its ticks are as steady as a clock, so ships can use pulsars to find their way.

SOLAR WIND
A stream of charged particles that flows out from the Sun in every direction.

GRAVITY
The pull between all things that have mass. It keeps the planets going around the Sun.

ORBIT
The path of one body around another.

OBERTH EFFECT
A burn made at high speed, close to a heavy body, gives a ship more speed than the same burn made far away.

SPEED OF LIGHT
About 300,000 km in one second. Nothing goes faster. A radio message travels at the speed of light.

RADIO
Light with long waves. Ships talk to Earth by radio. The farther the ship, the weaker the signal, and the fewer bits it can send each second.

BIT
The smallest piece of information: a yes or a no, a 1 or a 0.

CODE
A rule for writing symbols as bits. A good code gives short words to common symbols and long words to rare ones.

HUFFMAN CODE
A code that gives every symbol a whole number of bits. It is the best such code when you know how often each symbol appears.

LEMPEL-ZIV
A way to compress a message by pointing back to something already written: go back so far, copy so much.

PREDICTION
A guess about what comes next. A program that predicts well can compress well, and a program that compresses well can predict well.

NUCLEAR REACTOR
A machine that makes heat by splitting atoms. Far from the Sun, where solar panels give too little power, a ship needs a reactor.

SOLAR PANEL
A panel that turns sunlight into electric power. At Jupiter it gives about one twenty-seventh of the power it gives at Earth.

GREENHOUSE
A room where plants grow under lamps. On a long voyage it gives food, water and air.

POTATO
A plant grown for the food it stores under the ground. It grows well in a greenhouse and gives much food for little space.

DEEP SPACE NETWORK
Large radio dishes on Earth that listen to far away ships.

VOYAGER 1
A probe launched in 1977. It passed Jupiter and Saturn and then left the heliopause in 2012. It still sends a few bits to Earth each second.

PIONEER 10
A probe launched in 1972, the first to cross the asteroid belt and pass Jupiter. Its last signal reached Earth in 2003.

CLAUDE SHANNON
An engineer who in 1948 showed how to measure information in bits, and how few bits a message needs.

DAVID HUFFMAN
A student who in 1952 found the best way to give each symbol a whole number of bits.

ABRAHAM LEMPEL AND JACOB ZIV
Two engineers who in 1977 and 1978 showed how to compress a message by copying from what came before.

HUTTER PRIZE
A prize for compressing a large piece of an encyclopedia. Its idea is that to compress text well, a program must understand it.

KOLMOGOROV COMPLEXITY
The length of the shortest program that prints a given message. No program can find it for every message.

MORSE CODE
A code of short and long signals. The common letter E is one short signal; the rare letter Q is four.

SPUTNIK 1
The first satellite, launched in 1957. Its radio sent only beeps.

APOLLO 11
The first crewed landing on the Moon, in 1969.

INTERNATIONAL SPACE STATION
A station that went around the Earth about every 90 minutes. People lived on it for more than twenty years.

LIGHT DELAY
The time a radio message takes to arrive. From Mars it is a few minutes; from the edge of the solar system it is most of a day.

STAR
A ball of hot gas that makes its own light. The Sun is a star.

GALAXY
A great group of stars. The Sun is one of some hundred billion stars in the Milky Way.

COSMIC MICROWAVE BACKGROUND
Faint radio light left over from the early universe. It comes from every direction, and an antenna pointed at empty sky hears it as noise.

NOISE
A signal with no pattern. It cannot be compressed, because there is nothing in it to guess.

WATER
The most needed thing on a ship. Almost all of it is cleaned and used again.

AIR
On a ship, air is made from water and cleaned by machines and plants.

HYDROGEN
The first and lightest element. One proton and one electron. About three quarters of the ordinary matter in the universe is hydrogen.

HELIUM
The second element. It was first seen in the light of the Sun in 1868, before anyone found it on the Earth. It does not burn.

CARBON
The sixth element. Every living thing on the Earth is built around it. Diamond and pencil lead are both pure carbon.

NITROGEN
The seventh element. About 78 percent of the air of the Earth is nitrogen. Plants need it to grow.

OXYGEN
The eighth element. About 21 percent of the air of the Earth is oxygen. People need it to breathe, and fire needs it to burn.

IRON
The twenty-sixth element. The centre of the Earth is mostly iron and nickel. Iron is the last element a star can make by burning lighter ones.

SILICON
The fourteenth element. Most rock is made of silicon and oxygen. Computer chips are made of very pure silicon.

URANIUM
The ninety-second element and the heaviest found in nature in large amounts. Its atoms can split and give off heat. It is the fuel of most nuclear reactors.

ATOM
The smallest part of an element. A small heavy nucleus with electrons around it. Most of an atom is empty space.

ELECTRON
A small particle with a negative charge. It has about one part in 1836 of the mass of a proton. Electric current is moving electrons.

PROTON
A particle with a positive charge, found in the nucleus of every atom. The number of protons tells which element an atom is.

NEUTRON
A particle with no charge, found in the nucleus. Free neutrons keep a nuclear reactor running.

PHOTON
A single piece of light. Radio, heat, light and X-rays are all made of photons, with different energies.

WAVELENGTH
The distance from one wave top to the next. Radio waves can be longer than a house; X-rays are smaller than an atom.

FREQUENCY
How many waves pass each second. It is measured in hertz. A higher frequency means a shorter wavelength.

TEMPERATURE
How fast the atoms of a thing are moving. It is measured in degrees, or in kelvin from absolute zero.

ABSOLUTE ZERO
The lowest temperature there can be, 0 kelvin or minus 273.15 degrees. Empty space far from any star is only about 2.7 kelvin.

VACUUM
Space with almost nothing in it. Sound cannot travel in a vacuum, but light and radio can.

PRESSURE
How hard a gas or liquid pushes. Air on the Earth pushes with about 101 kilopascals. On a ship, the air is kept at about the same pressure.

RADIATION
Energy that travels as light or as fast particles. Some of it can harm living cells. Far from the Earth there is no air and no magnetic field to stop it.

COSMIC RAY
A very fast particle from beyond the solar system, most often a proton. A few pass through every person on the ship each minute.

MAGNETIC FIELD
The space around a magnet where it pulls and pushes. The magnetic field of the Earth turns most of the solar wind aside.

BLACK HOLE
A place where so much mass is pressed together that nothing, not even light, can get out. The first picture of one was made in 2019.

NEUTRON STAR
What is left after some large stars explode. It is about 20 km across but holds more mass than the Sun. A pulsar is a neutron star that turns.

SUPERNOVA
The explosion of a star. For a few weeks it can shine brighter than a whole galaxy. Many of the elements in the Earth were made in one.

WHITE DWARF
The small hot core left when a star like the Sun runs out of fuel. The Sun will become one in about five billion years.

RED GIANT
A star near the end of its life that has grown very large. When the Sun becomes a red giant it may reach the orbit of the Earth.

NEBULA
A cloud of gas and dust in space. New stars are born in some of them.

BIG BANG
The beginning of the universe as we know it, about 13.8 billion years ago. Everything was hot and close together, and it has been spreading out since.

EXOPLANET
A planet that goes around a star other than the Sun. The first one around a star like the Sun was found in 1995. Thousands are now known.

MILKY WAY
The galaxy the Sun belongs to. From a dark place on the Earth it looks like a faint band of light across the sky.

ANDROMEDA
The nearest large galaxy, about 2.5 million light years away. It is moving toward the Milky Way.

ECLIPSE
When one body passes into the shadow of another. In an eclipse of the Sun, the Moon covers the Sun for a few minutes.

OCCULTATION
When a near body passes in front of a far one and hides it. Watching a star go out and come back can show the size and shape of what passed in front.

PARALLAX
The way a near thing seems to move against far things when you move. It is used to measure the distance to near stars.

TELESCOPE
A tool that gathers more light than an eye can. A bigger mirror sees fainter things.

HUBBLE SPACE TELESCOPE
A telescope that went around the Earth from 1990. Above the air, its pictures were sharp.

JAMES WEBB SPACE TELESCOPE
A large telescope for heat light, launched in 2021. It works about 1.5 million km from the Earth, in the cold, with a shade that hides it from the Sun.

NICOLAUS COPERNICUS
He wrote in 1543 that the Earth goes around the Sun, not the Sun around the Earth.

GALILEO GALILEI
He pointed a telescope at Jupiter in 1610 and saw four moons going around it. They are still called the Galilean moons.

JOHANNES KEPLER
He found that planets move in ellipses, not circles, and that they move faster when they are nearer the Sun.

ISAAC NEWTON
He wrote in 1687 that the same gravity that makes an apple fall keeps the Moon in its orbit. With his laws, the path of a ship can be worked out years ahead.

ALBERT EINSTEIN
He showed that space and time bend near mass. In 1919, stars seen near the Sun during an eclipse were found a little out of place, as he had said.

ZERO
The number for nothing. Writing numbers with a zero and ten digits made sums much easier.

PI
The length around a circle divided by the length across it. About 3.14159. Its digits go on without end and never repeat.

BINARY NUMBER
A number written with only 0 and 1. Five is 101. Every computer on the ship works in binary.

LOGARITHM
How many times a number must be multiplied by itself to make another. The number of bits needed to choose one thing out of 1024 is the logarithm of 1024 to base 2, which is 10.

PROBABILITY
How likely something is, from 0 for never to 1 for always. A symbol with probability one half costs one bit to send.

FIBONACCI NUMBERS
1, 1, 2, 3, 5, 8, 13, 21. Each number is the sum of the two before it. A long list of them can be sent with a very short program.

ALGORITHM
A list of steps that solves a problem. A good algorithm does the same job in fewer steps.

ALAN TURING
He wrote in 1936 about a simple machine that can do any sum that can be done by steps. Every computer is such a machine.

ADA LOVELACE
She wrote in 1843 what may be the first program, for a machine that was never finished.

COMPUTER
A machine that follows a program. The first ones filled a room. The computers on the ship each fit in a hand.

TRANSISTOR
A small switch with no moving parts, first made in 1947. A computer chip holds billions of them.

PROGRAM
A list of instructions for a computer. A program can also be read as data, and data can be read as a program.

BYTE
Eight bits. One byte can hold one of 256 values, such as one letter.

ERROR CORRECTION
Sending a few extra bits so that the reader can find and fix bits that went wrong on the way. Every message from deep space uses it.

CHECKSUM
A short number made from a message. If the number does not match, something in the message changed.

HAMMING CODE
A way to add check bits so that any single wrong bit can be found and fixed. Richard Hamming made it in 1950.

FOURIER TRANSFORM
A way to write any signal as a sum of waves of different frequencies. Joseph Fourier used it in 1822 to study heat.

JPEG
A way to compress pictures. It keeps the slow changes and drops the fine detail an eye would not miss.

MP3
A way to compress sound. It drops the parts of a sound that the ear cannot hear under the louder parts.

WAVELET
A short wave used to split a picture or a sound into coarse and fine parts. The coarse parts can be sent first.

LZ77
A way to compress text by writing, for each repeated part, how far back it was seen before and how long it is.

GZIP
A common program for compressing files. It finds repeated parts and then writes them with a Huffman code.

CONTEXT MIXING
A way to compress by asking many small models to guess the next symbol and mixing their guesses. It is slow but very good.

REDUNDANCY
The part of a message that could be left out without losing anything. Written English has a great deal of it.

ZIPF'S LAW
In a long text, the most common word appears about twice as often as the second, three times as often as the third, and so on.

ALPHABET
A small set of letters used to write the sounds of a language. English uses 26. The most common English letter is E.

WRITING
The first known writing was made about 5,000 years ago. Before writing, all that people knew had to be kept in memory and spoken.

PRINTING PRESS
A machine for printing pages from movable letters, made in Europe around 1450. Books became cheap, and knowledge spread.

TELEGRAPH
A way to send messages by electric current along a wire. The first long line in the United States opened in 1844.

TELEPHONE
A way to send the voice along a wire, first shown in 1876.

INTERNET
A network that joins the computers of the Earth. A message is cut into small packets, and each packet finds its own way.

PACKET
A small piece of a message with an address at the front. A relay reads the address and sends the packet on.

ROCKET
A machine that moves by throwing mass out of its back. It needs no air to push on, so it works in space.

ROCKET EQUATION
Konstantin Tsiolkovsky wrote in 1903 how much a rocket can change its speed: it depends on how fast it throws out mass and on how much of the rocket is fuel.

ESCAPE VELOCITY
The speed needed to leave a body and never fall back. For the Earth it is about 11.2 km each second.

GRAVITY ASSIST
Passing close to a planet to change speed and direction without using fuel. The ship takes a little of the motion of the planet.

HOHMANN TRANSFER
The orbit that uses the least fuel to go from one circular orbit to another. It touches both orbits, one at each end.

YURI GAGARIN
The first person in space, in 1961. He went once around the Earth in 108 minutes.

VALENTINA TERESHKOVA
The first woman in space, in 1963. She went around the Earth 48 times.

MIR
A space station that went around the Earth from 1986 to 2001.

VOYAGER GOLDEN RECORD
A disc carried by both Voyager ships, with sounds, music, greetings and pictures of the Earth, for anyone who might find it.

CASSINI
A probe that went around Saturn from 2004 to 2017. At the end it was sent into Saturn so it could not fall onto Enceladus or Titan.

JUNO
A probe that has gone around Jupiter since 2016, passing low over its poles.

NEW HORIZONS
A probe that flew past Pluto in 2015. Its pictures took months to arrive, a few bits at a time.

OCEAN
Salt water covers about 71 percent of the Earth. Most of the ocean has never been seen by people.

ATMOSPHERE
The layer of gas around a planet. The atmosphere of the Earth is thin: most of it is less than 16 km high.

VOLCANO
An opening where hot rock from inside a planet comes out. There are volcanoes on the Earth, on Io, and once on Mars.

EARTHQUAKE
A sudden shaking of the ground when rock breaks and slips. Waves from earthquakes show what is inside the Earth.

SEASON
The Earth is tipped about 23.4 degrees. For half the year one half of the Earth leans toward the Sun and has summer.

TIDE
The rise and fall of the sea, about twice a day, caused mostly by the pull of the Moon.

DAY
The time the Earth takes to turn once, 24 hours. On the ship, a day is still 24 hours, kept by the clock and by the lights.

YEAR
The time the Earth takes to go once around the Sun, about 365.25 days.

RAIN
Water that falls from clouds. Children on the ship have never seen it, except in pictures and in letters.

CELL
The smallest living unit. A person is made of tens of trillions of cells.

DNA
A long molecule that holds the plan of a living thing, written with four letters: A, C, G and T. The plan of a person is about three billion letters long.

GENE
A part of DNA that holds the plan for one protein.

PROTEIN
A long chain that folds into a shape and does work in a cell. Muscle, hair and many medicines are proteins.

EVOLUTION
Living things change over many generations, because the ones best fitted to their world leave more young. Charles Darwin wrote about it in 1859.

PHOTOSYNTHESIS
How plants use light to make food from water and carbon dioxide. They give off oxygen.

BACTERIA
Very small living things of one cell. A person carries more bacteria than cells of their own.

BONE
In free fall, bones lose about one percent of their mass each month. Crew members exercise every day to slow it.

MUSCLE
Muscles that are not used grow weak. On the ship, the crew runs, lifts and pulls for about two hours each day.

SLEEP
People need about eight hours of sleep. On the ship, the lights dim at the same time every night.

HEART
The heart beats about 100,000 times a day. In free fall, the blood moves toward the head and the face looks round.

FOOD
Most food on the ship was packed on the Earth. Some is grown in the greenhouse. A fresh tomato is a good day.

TOMATO
A plant grown in the greenhouse. It needs light, water and care. It tastes of home.

WATER RECOVERY
Water from air, from washing and from the crew is cleaned and used again. Almost none is lost.

RADIATION SHIELD
Water tanks around the sleeping rooms stop part of the radiation. The water that protects the crew is also the water they drink.

MISSION ELAPSED TIME
The time since launch, written MET. It is given in years, days, hours, minutes and seconds.

STATUS REPORT
A short daily message from the ship to the Earth. When nothing is wrong it says: All systems normal.

LETTER
A message from home. It may be months old, and it is read many times.

CHESS
A game for two on a board of 64 squares. A game by radio can take years; each move must wait for the light delay.

MUSIC
Sounds put in order. A song can be written as a short list of notes, much smaller than its sound.

BIRTHDAY
On the ship, a birthday is kept by the date on the Earth. There is a cake when there is flour.

LANGUAGE
Words and the rules for putting them together. A reader who knows a language can guess the next word, and so a text in it can be written in fewer bits.

MEMORY
What is kept from the past to guess the future. A program with more memory can guess better.

KNOWLEDGE
What is learned from many messages, kept so that the next message is less of a surprise.

CLOCK
A machine that counts equal steps of time. Early clocks used falling water or a swinging weight; the best clocks today count the vibrations of atoms and lose less than a second in millions of years. Every message the ship sends carries the time it was written.

CALENDAR
A way of naming days. Because a year is not a whole number of days, most calendars add a leap day almost every fourth year, so that the seasons stay in place.

MAP
A small drawing of a large place. A map leaves out almost everything and keeps only what the reader needs, which is why it is useful. Every good map is a kind of compression.

NAVIGATION
Finding where you are and how to get where you are going. Sailors used the Sun, the stars and a clock; the ship uses the stars, radio timing from Earth and the known pull of every planet.

STAR TRACKER
A small camera on the ship that photographs the stars and compares them with a stored chart. From the pattern alone it can tell which way the ship is pointing.

ANTENNA
A shaped piece of metal that sends or catches radio waves. The main dish of the ship must point at the Earth to within a small fraction of a degree, or the signal is lost.

SIGNAL TO NOISE
How strong a message is compared with the noise around it. Far from the Earth the signal grows weak, so the ship must send more slowly to be understood.

BANDWIDTH
How many bits a link can carry each second. Near the Earth the ship could send pictures and video; at the edge of the solar system, a short letter can take a whole day.

DATA RATE
The number of bits sent each second. Doubling the distance cuts the strength of a radio signal to one quarter, so the data rate must fall as the ship goes farther.

CODEBOOK
A list that both sides of a link agree on before the message is sent. A long phrase in the book can be sent as one short number, but only if the reader has the same book.

DICTIONARY
A list of words and what they mean. A compression program can build its own dictionary as it reads, so that each common word costs less the second time it appears.

SHORT MESSAGE
On a slow link, every word is weighed. The crew learned to write letters without greetings and without the words that the reader could guess.

TRANSLATION
Moving a message from one language to another. A translator must understand the message, not just the words; a word for word copy often makes no sense.

PATTERN
Something that repeats or follows a rule. Finding a pattern is the first step in both understanding and compression: what follows a rule does not need to be sent.

RANDOMNESS
Having no pattern at all. A truly random message cannot be guessed and cannot be made shorter. Most messages that look random are not.

SCIENTIFIC METHOD
Making a guess, testing it against what happens, and keeping the guess only while it keeps working. A good theory is short and explains many things.

OCCAM'S RAZOR
When two explanations fit what is seen, prefer the simpler one. In the language of compression: prefer the shorter program.

LIBRARY OF ALEXANDRIA
A great library of the ancient world in Egypt. Much of what it held was lost, and no one knows exactly how much. Knowledge that is kept in only one place can be lost at once.

MEMORY CORE
The part of the ship's computer that keeps the encyclopedia, the logs and the letters. It is copied three times, in three different parts of the ship.

LOG
A record of what happened and when. The ship keeps a log of every course change, every fault and every message, in case someone later needs to understand what went wrong.

FAULT
Something on the ship that does not work as it should. Most faults are small and are fixed the same day. Each one is written in the log and reported to the Earth.

SPARE PARTS
The ship carries spare parts for the machines it cannot live without. When a spare is used, the crew writes it down, because there is no store to buy another.

THREE DIMENSIONAL PRINTER
A machine that builds a part layer by layer from a drawing. On the ship it is used to make tools, clips and small parts that were never packed.

HYDROPONICS
Growing plants in water with food for the roots, without soil. Most of the plants in the greenhouse are grown this way.

SOIL
On the Earth, plants grow in soil: broken rock, dead plants, water, air and many small living things. A handful of good soil holds billions of bacteria.

FOREST
A large area covered with trees. Forests make much of the oxygen of the Earth and are home to most of the land animals.

BIRD
An animal with feathers. Some birds fly across whole oceans each year and find the same place again, using the Sun, the stars and the magnetic field of the Earth.

ALBATROSS BIRD
A large sea bird that can glide for hours without beating its wings. Some fly around the whole Earth. The first crewed ship to the outer planets was named after it.

GOOSE
A bird that flies far in long lines. In old Chinese poems, a wild goose carries letters from people far away to the people they love. Anser is the Latin name for goose.

HOME
The place you come from and the people there. On the ship, home is a blue point that is harder to find each year.

ALBATROSS
The first crewed ship to the outer solar system. It left Earth two years before Anser. Contact lost. Communication failure, under investigation.

ANSER
The second crewed ship to the outer solar system. Eight crew.
'''
