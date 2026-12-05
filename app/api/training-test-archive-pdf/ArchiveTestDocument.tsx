import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  Font,
} from '@react-pdf/renderer'

Font.register({
  family: 'INPRO Archive Sans',
  fonts: [
    {
      src: `${process.cwd()}/public/fonts/DejaVuSans.ttf`,
      fontWeight: 'normal',
    },
    {
      src: `${process.cwd()}/public/fonts/DejaVuSans-Bold.ttf`,
      fontWeight: 'bold',
    },
  ],
})

export type ArchiveOption = {
  id: string
  option_text: string
  sort_order: number
}

export type ArchiveMedia = {
  id: string
  image_data: string
  sort_order: number
}

export type ArchiveQuestion = {
  id: string
  question_text: string
  bloom_level?: number | null
  is_critical?: boolean | null
  visual_answer_key?: string | null
  options: ArchiveOption[]
  media: ArchiveMedia[]
}

export type ArchiveModule = {
  id: string
  code: string
  name: string
  questions: ArchiveQuestion[]
}

type Props = {
  testName: string
  modules: ArchiveModule[]
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 50,
    paddingHorizontal: 42,
    fontSize: 10,
    fontFamily: 'INPRO Archive Sans',
  },

  title: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
  },

  subtitle: {
    textAlign: 'center',
    marginTop: 6,
    fontSize: 12,
    fontWeight: 'bold',
  },

  testName: {
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 22,
    fontWeight: 'bold',
  },

  moduleTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  question: {
    marginBottom: 14,
  },

  questionText: {
    lineHeight: 1.35,
  },

  technicalImage: {
    width: 340,
    height: 176,
    objectFit: 'contain',
    alignSelf: 'center',
    marginTop: 6,
    marginBottom: 6,
  },

  visualImage: {
    width: 440,
    height: 310,
    objectFit: 'contain',
    alignSelf: 'center',
    marginTop: 6,
    marginBottom: 6,
  },

  legacyImage: {
    width: 250,
    height: 165,
    objectFit: 'contain',
    alignSelf: 'center',
    marginTop: 5,
  },

  option: {
    marginLeft: 12,
    marginTop: 4,
    lineHeight: 1.25,
  },

  visualAnswerRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
    marginBottom: 8,
  },

  visualAnswer: {
    fontSize: 12,
  },

  signatures: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  signatureBlock: {
    width: '46%',
    alignItems: 'center',
  },

  signatureLine: {
    width: '100%',
    borderBottomWidth: 0.7,
    borderBottomColor: '#333333',
    height: 22,
    marginBottom: 5,
  },

  footer: {
    position: 'absolute',
    bottom: 20,
    left: 42,
    right: 42,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
  },
})

const visualTasks = [
  'Navesti opasnosti i štetnosti koje su prisutne u prikazanoj radnoj situaciji.',
  'Navesti koje mere bezbednosti i zdravlja na radu su primenjene.',
  'Navesti koje mere nisu primenjene, a trebalo ih je primeniti.',
]

const answerLetters = ['A', 'B', 'C', 'D']

export default function ArchiveTestDocument({
  testName,
  modules,
}: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>

        <Text style={styles.title}>
          TEST
        </Text>

        <Text style={styles.subtitle}>
          OBUKA ZA BEZBEDAN I ZDRAV RAD
        </Text>

        <Text style={styles.testName}>
          {testName}
        </Text>

        <Text>
          Poslodavac: ______________________________
        </Text>

        <Text style={{ marginTop: 10 }}>
          Ime i prezime zaposlenog:
          __________________________
        </Text>

        <Text style={{ marginTop: 10 }}>
          Datum: ____________________
        </Text>

        {modules.map((module, moduleIndex) => {

          const previousQuestionCount = modules
            .slice(0, moduleIndex)
            .reduce(
              (sum, item) =>
                sum + item.questions.length,
              0
            )

          return (
            <View
              key={module.id}
              style={{ marginTop: 18 }}
            >

              <Text
                style={styles.moduleTitle}
                minPresenceAhead={50}
              >
                {module.code} — {module.name}
              </Text>

              {module.questions.map(
                (question, index) => {

                  const questionNumber =
                    previousQuestionCount + index + 1

                  const hasOptions =
                    question.options.length > 0

                  const hasMedia =
                    question.media.length > 0

                  const isNewVisual =
                    !hasOptions &&
                    hasMedia &&
                    answerLetters.includes(
                      question.visual_answer_key ?? ''
                    )

                  const isLegacyVisual =
                    !hasOptions &&
                    hasMedia &&
                    !isNewVisual

                  return (
                    <View
                      key={question.id}
                      wrap={false}
                      style={styles.question}
                    >

                      <Text style={styles.questionText}>
                        {questionNumber}.{' '}
                        {question.question_text}
                      </Text>

                      {question.media.map((media) => (
                        <Image
                          key={media.id}
                          src={media.image_data}
                          style={
                            hasOptions
                              ? styles.technicalImage
                              : isNewVisual
                                ? styles.visualImage
                                : styles.legacyImage
                          }
                        />
                      ))}

                      {hasOptions &&
                        question.options.map(
                          (option) => (
                            <Text
                              key={option.id}
                              style={styles.option}
                            >
                              □ {option.option_text}
                            </Text>
                          )
                        )}

                      {isNewVisual && (
                        <View style={{ marginTop: 5 }}>

                          <Text>
                            Označiti jedan tačan odgovor:
                          </Text>

                          <View
                            style={styles.visualAnswerRow}
                          >
                            {answerLetters.map(
                              (letter) => (
                                <Text
                                  key={letter}
                                  style={
                                    styles.visualAnswer
                                  }
                                >
                                  □ {letter}
                                </Text>
                              )
                            )}
                          </View>

                        </View>
                      )}

                      {isLegacyVisual && (
                        <View style={{ marginTop: 6 }}>

                          {visualTasks.map(
                            (task, i) => (
                              <View
                                key={i}
                                style={{
                                  marginBottom: 7,
                                }}
                              >
                                <Text>
                                  {i + 1}. {task}
                                </Text>

                                <View
                                  style={{
                                    height: 10,
                                    borderBottomWidth: 0.6,
                                    borderBottomColor:
                                      '#777',
                                  }}
                                />
                              </View>
                            )
                          )}

                        </View>
                      )}

                    </View>
                  )
                }
              )}

            </View>
          )
        })}

        <View
          style={styles.signatures}
          wrap={false}
        >

          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text>Potpis zaposlenog</Text>
          </View>

          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text>Potpis savetnika za BZR</Text>
          </View>

        </View>

        <View style={styles.footer} fixed>

          <Text
            render={({ pageNumber, totalPages }) =>
              `${pageNumber}/${totalPages}`
            }
          />

          <Text>INPRO DOO BZR</Text>

        </View>

      </Page>
    </Document>
  )
}
