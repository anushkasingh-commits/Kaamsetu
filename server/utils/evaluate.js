// Runs the AI scoring for one application and saves the result.
// If the AI is busy or fails, the application is still saved (evalStatus = failed)
// and the employer can press "Re-run AI scoring" later.

const { scoreAnswers, PROMPT_VERSION } = require('./aiTasks')

module.exports = async function evaluateApplication(job, application) {
  try {
    const result = await scoreAnswers(
      job,
      application.answers.map((a) => ({ question: a.question, skill: a.skill, answer: a.answer }))
    )

    application.evaluation = {
      scores: result.scores,
      overall: result.overall,
      summary: result.summary,
      strengths: result.strengths,
      risks: result.risks,
      promptVersion: PROMPT_VERSION,
    }
    application.evalStatus = 'done'
    await application.save()
    return { ok: true }
  } catch (err) {
    console.log('AI scoring failed:', err.message)
    application.evalStatus = 'failed'
    await application.save()
    return { ok: false, message: err.message }
  }
}
