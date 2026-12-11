import { useState } from 'react';

interface QuizQuestion {
    word: string;
    partOfSpeech: string;
    prompt: string;
    options: string[];
    answerIndex: number;
    explanation: string;
}

interface DiscussionCard {
    topic: string;
    level: string;
    prompt: string;
    followUps: string[];
    keywords: { term: string; meaning: string }[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
    {
        word: 'Resilient',
        partOfSpeech: 'adjective',
        prompt: 'Although the team faced technical issues before the presentation, they stayed resilient and finished strong.',
        options: [
            'Mudah menyerah saat ada masalah',
            'Tangguh dan cepat bangkit dari kesulitan',
            'Terlalu percaya diri tanpa persiapan',
            'Ragu-ragu mengambil keputusan',
        ],
        answerIndex: 1,
        explanation: '"Resilient" berarti tangguh atau mampu cepat pulih dan bertahan menghadapi tantangan.',
    },
    {
        word: 'Concise',
        partOfSpeech: 'adjective',
        prompt: 'Keep your slide text concise so the audience can focus on your explanation.',
        options: [
            'Singkat, padat, dan jelas',
            'Panjang dan penuh detail teknis',
            'Berulang-ulang agar diingat',
            'Ditulis dengan gaya puitis',
        ],
        answerIndex: 0,
        explanation: '"Concise" menggambarkan penyampaian informasi secara ringkas tanpa bertele-tele.',
    },
    {
        word: 'Collaborate',
        partOfSpeech: 'verb',
        prompt: 'Students from different classes collaborate to organize the weekly study club.',
        options: [
            'Bekerja sendiri secara diam-diam',
            'Menunda pekerjaan hingga tenggat waktu',
            'Bekerja sama mencapai tujuan bersama',
            'Membandingkan nilai satu sama lain',
        ],
        answerIndex: 2,
        explanation: '"Collaborate" berarti bekerja sama dengan orang lain untuk menghasilkan sesuatu.',
    },
    {
        word: 'Clarify',
        partOfSpeech: 'verb',
        prompt: 'Could you clarify what you meant by "digital footprint" in your last example?',
        options: [
            'Menghapus bagian yang tidak penting',
            'Memperjelas maksud agar mudah dipahami',
            'Mengubah topik pembicaraan',
            'Mengkritik pendapat teman',
        ],
        answerIndex: 1,
        explanation: '"Clarify" dipakai ketika kita meminta atau memberi penjelasan agar sesuatu lebih jelas.',
    },
    {
        word: 'Perspective',
        partOfSpeech: 'noun',
        prompt: 'Listening to everyone’s perspective helps our group solve problems fairly.',
        options: ['Sudut pandang', 'Jadwal kegiatan', 'Aturan tertulis', 'Hasil akhir'],
        answerIndex: 0,
        explanation: '"Perspective" berarti sudut pandang atau cara seseorang melihat suatu hal.',
    },
    {
        word: 'Articulate',
        partOfSpeech: 'adjective',
        prompt: 'She is very articulate when explaining complex Python concepts to beginners.',
        options: [
            'Sangat pemalu di depan umum',
            'Fasih dan jelas dalam menyampaikan gagasan',
            'Cepat berbicara tanpa jeda',
            'Sering lupa poin utama',
        ],
        answerIndex: 1,
        explanation: '"Articulate" berarti mampu mengungkapkan ide secara jelas, runtut, dan efektif.',
    },
];

const DISCUSSION_CARDS: DiscussionCard[] = [
    {
        topic: 'Technology & Study Habits',
        level: 'Intermediate',
        prompt: 'If you could only keep one app or tool to help you study for a whole semester, which one would you choose and why?',
        followUps: [
            'How does this tool help you stay consistent?',
            'What distraction is hardest to avoid when studying with a phone or laptop?',
        ],
        keywords: [
            { term: 'distraction', meaning: 'gangguan fokus' },
            { term: 'consistent', meaning: 'konsisten / rutin' },
            { term: 'efficient', meaning: 'efisien / hemat waktu' },
        ],
    },
    {
        topic: 'Teamwork & Leadership',
        level: 'Beginner–Intermediate',
        prompt: 'What makes a group project enjoyable, and what do you usually do when teammates have different opinions?',
        followUps: [
            'Do you prefer leading a group or handling a specific task?',
            'How can a team divide tasks fairly?',
        ],
        keywords: [
            { term: 'compromise', meaning: 'kompromi / titik tengah' },
            { term: 'delegate', meaning: 'membagi tugas' },
            { term: 'reliable', meaning: 'dapat diandalkan' },
        ],
    },
    {
        topic: 'Cultural Exchange',
        level: 'Intermediate',
        prompt: 'Imagine welcoming an exchange student to Makassar for one weekend. What three places or foods would you introduce first?',
        followUps: [
            'How would you describe your favorite local food in English?',
            'What local habit might surprise a visitor at first?',
        ],
        keywords: [
            { term: 'hospitality', meaning: 'keramahtamahan' },
            { term: 'authentic', meaning: 'asli / khas' },
            { term: 'memorable', meaning: 'berkesan' },
        ],
    },
    {
        topic: 'Digital Literacy',
        level: 'Intermediate',
        prompt: 'Before sharing a viral post or news article in a class group chat, how do you check whether it is trustworthy?',
        followUps: [
            'Why do misleading headlines spread so fast?',
            'What advice would you give to younger students about online privacy?',
        ],
        keywords: [
            { term: 'verify', meaning: 'memverifikasi / cek kebenaran' },
            { term: 'credible', meaning: 'kredibel / tepercaya' },
            { term: 'misleading', meaning: 'menyesatkan' },
        ],
    },
];

function shuffleOrder(length: number, currentFirst?: number): number[] {
    const indices = Array.from({ length }, (_, index) => index);
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    if (currentFirst !== undefined && indices.length > 1 && indices[0] === currentFirst) {
        [indices[0], indices[1]] = [indices[1], indices[0]];
    }
    return indices;
}

export function EnglishStudyClubDemo() {
    const [tab, setTab] = useState<'quiz' | 'cards'>('quiz');

    const [quizOrder, setQuizOrder] = useState<number[]>(() => QUIZ_QUESTIONS.map((_, index) => index));
    const [quizStep, setQuizStep] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [score, setScore] = useState(0);
    const [quizFinished, setQuizFinished] = useState(false);

    const [cardIndex, setCardIndex] = useState(0);
    const [showHints, setShowHints] = useState(true);

    const currentQuestion = QUIZ_QUESTIONS[quizOrder[quizStep]];
    const currentCard = DISCUSSION_CARDS[cardIndex];
    const hasAnswered = selectedOption !== null;
    const isCorrect = selectedOption === currentQuestion.answerIndex;

    function chooseOption(optionIndex: number) {
        if (hasAnswered) {
            return;
        }
        setSelectedOption(optionIndex);
        if (optionIndex === currentQuestion.answerIndex) {
            setScore((prev) => prev + 1);
        }
    }

    function nextQuestion() {
        if (quizStep + 1 >= quizOrder.length) {
            setQuizFinished(true);
            return;
        }
        setQuizStep((prev) => prev + 1);
        setSelectedOption(null);
    }

    function restartQuiz(shuffle: boolean) {
        setQuizOrder(shuffle ? shuffleOrder(QUIZ_QUESTIONS.length, quizOrder[0]) : QUIZ_QUESTIONS.map((_, i) => i));
        setQuizStep(0);
        setSelectedOption(null);
        setScore(0);
        setQuizFinished(false);
    }

    function randomCard() {
        const next = shuffleOrder(DISCUSSION_CARDS.length, cardIndex)[0];
        setCardIndex(next);
    }

    return (
        <section
            aria-label="Simulasi English Study Club"
            className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 bg-stone-50/70 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div>
                    <p className="text-[11px] font-semibold tracking-[0.18em] text-teal-700 uppercase dark:text-teal-400">
                        Simulasi Interaktif
                    </p>
                    <h2 className="mt-0.5 text-base font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                        Coba Kuis Kosakata &amp; Kartu Diskusi
                    </h2>
                </div>

                <div
                    role="tablist"
                    aria-label="Mode simulasi"
                    className="flex items-center gap-1 rounded-xl bg-stone-200/70 p-1 dark:bg-zinc-800"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'quiz'}
                        onClick={() => setTab('quiz')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            tab === 'quiz'
                                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        Kuis Kosakata
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'cards'}
                        onClick={() => setTab('cards')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            tab === 'cards'
                                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        Kartu Diskusi
                    </button>
                </div>
            </div>

            {tab === 'quiz' ? (
                <div className="p-5 sm:p-6">
                    {quizFinished ? (
                        <div className="space-y-4 py-4 text-center">
                            <p className="text-xs font-semibold tracking-[0.18em] text-teal-700 uppercase dark:text-teal-400">
                                Sesi Selesai
                            </p>
                            <p className="text-3xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                Skor: {score} / {quizOrder.length}
                            </p>
                            <p className="mx-auto max-w-md text-sm text-stone-600 dark:text-zinc-400">
                                {score === quizOrder.length
                                    ? 'Luar biasa! Semua kosakata terjawab tepat.'
                                    : score >= Math.ceil(quizOrder.length / 2)
                                      ? 'Bagus! Coba acak ulang soal untuk melatih konteks kalimatnya.'
                                      : 'Terus berlatih! Baca penjelasan tiap kata dan coba ulangi kuisnya.'}
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => restartQuiz(true)}
                                    className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                                >
                                    Acak &amp; Main Lagi
                                </button>
                                <button
                                    type="button"
                                    onClick={() => restartQuiz(false)}
                                    className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Ulangi Urutan Awal
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-zinc-400">
                                <span className="font-medium">
                                    Soal {quizStep + 1} dari {quizOrder.length}
                                </span>
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                                        Skor: {score}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => restartQuiz(true)}
                                        className="font-medium text-stone-600 underline-offset-2 hover:text-teal-700 hover:underline dark:text-zinc-400 dark:hover:text-teal-400"
                                    >
                                        Acak soal
                                    </button>
                                </div>
                            </div>

                            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                                <div className="flex flex-wrap items-baseline gap-2">
                                    <span className="text-xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                        {currentQuestion.word}
                                    </span>
                                    <span className="rounded-md bg-teal-700/10 px-2 py-0.5 text-[11px] font-medium text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                                        {currentQuestion.partOfSpeech}
                                    </span>
                                </div>
                                <p className="mt-2 text-sm leading-relaxed text-stone-700 italic dark:text-zinc-300">
                                    &ldquo;{currentQuestion.prompt}&rdquo;
                                </p>
                            </div>

                            <div className="grid gap-2.5 sm:grid-cols-2">
                                {currentQuestion.options.map((option, index) => {
                                    const isChosen = selectedOption === index;
                                    const isAnswer = index === currentQuestion.answerIndex;

                                    let style =
                                        'border-stone-200 bg-white text-stone-800 hover:border-teal-700/50 hover:bg-stone-50 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200 dark:hover:border-teal-400/50';

                                    if (hasAnswered) {
                                        if (isAnswer) {
                                            style =
                                                'border-teal-600 bg-teal-700/10 text-teal-900 dark:border-teal-400 dark:bg-teal-400/15 dark:text-teal-200';
                                        } else if (isChosen) {
                                            style =
                                                'border-red-500/60 bg-red-500/10 text-red-800 dark:border-red-400/60 dark:text-red-300';
                                        } else {
                                            style =
                                                'border-stone-200/70 bg-stone-50/50 text-stone-500 dark:border-zinc-800/70 dark:bg-zinc-950/30 dark:text-zinc-400';
                                        }
                                    }

                                    return (
                                        <button
                                            key={option}
                                            type="button"
                                            disabled={hasAnswered}
                                            onClick={() => chooseOption(index)}
                                            className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition disabled:cursor-default ${style}`}
                                        >
                                            {option}
                                        </button>
                                    );
                                })}
                            </div>

                            {hasAnswered && (
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-stone-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
                                    <p className="text-xs leading-relaxed text-stone-700 dark:text-zinc-300">
                                        <span
                                            className={`mr-1.5 font-semibold ${
                                                isCorrect
                                                    ? 'text-teal-700 dark:text-teal-400'
                                                    : 'text-red-600 dark:text-red-400'
                                            }`}
                                        >
                                            {isCorrect ? 'Benar!' : 'Kurang tepat.'}
                                        </span>
                                        {currentQuestion.explanation}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={nextQuestion}
                                        className="shrink-0 rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                                    >
                                        {quizStep + 1 >= quizOrder.length ? 'Lihat Skor' : 'Soal Berikutnya'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-5 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-zinc-400">
                        <span>
                            Kartu {cardIndex + 1} dari {DISCUSSION_CARDS.length} ·{' '}
                            <span className="font-medium text-teal-700 dark:text-teal-400">{currentCard.level}</span>
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowHints((prev) => !prev)}
                            className="font-medium text-stone-600 underline-offset-2 hover:text-teal-700 hover:underline dark:text-zinc-400 dark:hover:text-teal-400"
                        >
                            {showHints ? 'Sembunyikan kosakata kunci' : 'Tampilkan kosakata kunci'}
                        </button>
                    </div>

                    <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-stone-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
                        <span className="inline-block rounded-full bg-teal-700/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                            {currentCard.topic}
                        </span>

                        <p className="text-lg leading-snug font-semibold text-stone-900 dark:text-zinc-100">
                            {currentCard.prompt}
                        </p>

                        <div className="space-y-1.5">
                            <p className="text-xs font-semibold tracking-wide text-stone-600 uppercase dark:text-zinc-400">
                                Pertanyaan lanjutan
                            </p>
                            <ul className="list-disc space-y-1 pl-4 text-sm text-stone-700 dark:text-zinc-300">
                                {currentCard.followUps.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>

                        {showHints && (
                            <div className="border-t border-stone-200/80 pt-3 dark:border-zinc-800">
                                <p className="mb-2 text-xs font-semibold tracking-wide text-stone-600 uppercase dark:text-zinc-400">
                                    Kosakata bantu
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {currentCard.keywords.map((kw) => (
                                        <span
                                            key={kw.term}
                                            className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs text-stone-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                                        >
                                            <strong className="font-semibold text-stone-900 dark:text-zinc-100">
                                                {kw.term}
                                            </strong>{' '}
                                            — {kw.meaning}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                setCardIndex((prev) => (prev - 1 + DISCUSSION_CARDS.length) % DISCUSSION_CARDS.length)
                            }
                            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            &larr; Sebelumnya
                        </button>
                        <button
                            type="button"
                            onClick={randomCard}
                            className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                        >
                            Acak Kartu
                        </button>
                        <button
                            type="button"
                            onClick={() => setCardIndex((prev) => (prev + 1) % DISCUSSION_CARDS.length)}
                            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            Berikutnya &rarr;
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}
