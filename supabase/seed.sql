-- Sample texts for the Library
insert into public.texts (slug,title,author,tradition,era,themes,body) values
('emerald-tablet', 'The Emerald Tablet', 'Attributed to Hermes Trismegistus · tr. Isaac Newton', 'Hermetic · Alchemical', 'c. 6th–8th century (Arabic); Newton''s translation c. 1680', array['as above so below','transformation','the one thing']::text[], 'Tis true without lying, certain and most true.

That which is below is like that which is above, and that which is above is like that which is below, to do the miracles of one only thing.

And as all things have been and arose from one by the mediation of one: so all things have their birth from this one thing by adaptation.

The Sun is its father, the Moon its mother, the wind hath carried it in its belly, the earth is its nurse.

The father of all perfection in the whole world is here. Its force or power is entire if it be converted into earth.

Separate thou the earth from the fire, the subtle from the gross, sweetly with great industry.

It ascends from the earth to the heaven and again it descends to the earth and receives the force of things superior and inferior.

By this means ye shall have the glory of the whole world, and thereby all obscurity shall fly from you.

Its force is above all force, for it vanquishes every subtle thing and penetrates every solid thing.

So was the world created.

From this are and do come admirable adaptations, whereof the means is here in this.

Hence I am called Hermes Trismegist, having the three parts of the philosophy of the whole world.

That which I have said of the operation of the Sun is accomplished and ended.'),
('seven-principles', 'The Seven Hermetic Principles', 'Three Initiates · The Kybalion', 'Hermetic', '1908', array['mind','vibration','polarity','rhythm','cause and effect']::text[], 'The Principles of Truth are Seven; he who knows these, understandingly, possesses the Magic Key before whose touch all the Doors of the Temple fly open.

I. The Principle of Mentalism. "The All is Mind; the Universe is Mental."

II. The Principle of Correspondence. "As above, so below; as below, so above."

III. The Principle of Vibration. "Nothing rests; everything moves; everything vibrates."

IV. The Principle of Polarity. "Everything is Dual; everything has poles; everything has its pair of opposites; like and unlike are the same; opposites are identical in nature, but different in degree; extremes meet; all truths are but half-truths; all paradoxes may be reconciled."

V. The Principle of Rhythm. "Everything flows, out and in; everything has its tides; all things rise and fall; the pendulum-swing manifests in everything; the measure of the swing to the right is the measure of the swing to the left; rhythm compensates."

VI. The Principle of Cause and Effect. "Every Cause has its Effect; every Effect has its Cause; everything happens according to Law; Chance is but a name for Law not recognized; there are many planes of causation, but nothing escapes the Law."

VII. The Principle of Gender. "Gender is in everything; everything has its Masculine and Feminine Principles; Gender manifests on all planes."

The lips of wisdom are closed, except to the ears of Understanding.'),
('delphic-maxims', 'Know Thyself: the Delphic Maxims', 'Inscribed at the Temple of Apollo, Delphi', 'Greek', 'c. 6th century BCE', array['self-knowledge','measure','humility']::text[], 'Three sayings were carved at the entrance of the temple at Delphi, where seekers came to consult the oracle.

Know thyself.

Nothing in excess.

Surety brings ruin.

The first was the condition of every other question. Before asking the god what to do, the seeker was asked to know who was asking.'),
('tao-te-ching', 'Tao Te Ching (selected chapters)', 'Lao Tzu · tr. James Legge', 'Taoist', 'c. 4th century BCE; Legge''s translation 1891', array['letting go','emptiness','self-mastery']::text[], 'Chapter 1. The Tao that can be trodden is not the enduring and unchanging Tao. The name that can be named is not the enduring and unchanging name.

Conceived of as having no name, it is the Originator of heaven and earth; conceived of as having a name, it is the Mother of all things.

Chapter 11. The thirty spokes unite in the one nave; but it is on the empty space for the axle, that the use of the wheel depends. Clay is fashioned into vessels; but it is on their empty hollowness, that their use depends. The door and windows are cut out from the walls to form an apartment; but it is on the empty space within, that its use depends. Therefore, what has a positive existence serves for profitable adaptation, and what has not that for actual usefulness.

Chapter 33. He who knows other men is discerning; he who knows himself is intelligent. He who overcomes others is strong; he who overcomes himself is mighty. He who is satisfied with his lot is rich; he who goes on acting with energy has a firm will.'),
('meditations', 'Meditations (selected passages)', 'Marcus Aurelius · tr. George Long', 'Stoic', 'c. 170–180 CE; Long''s translation 1862', array['what is in our power','presence','death']::text[], 'Men seek retreats for themselves, houses in the country, sea-shores, and mountains; and thou too art wont to desire such things very much. But this is altogether a mark of the most common sort of men, for it is in thy power whenever thou shalt choose to retire into thyself.

For nowhere either with more quiet or more freedom from trouble does a man retire than into his own soul.

Constantly then give to thyself this retreat, and renew thyself.

Do not act as if thou wert going to live ten thousand years. Death hangs over thee. While thou livest, while it is in thy power, be good.')
on conflict (slug) do update set body = excluded.body, title = excluded.title;
