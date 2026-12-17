import { useMutation } from '@tanstack/react-query'
import { getFeedback } from '@stafy/api/generated/endpoints/feedback/feedback'
import type { FeedbackIn } from '@stafy/api/generated/endpoints/index.schemas'
import { getApiError, getCodedErrorMessage } from '@stafy/services/apiErrors'
import { showToast } from '@stafy/lib/toast'

export function useSendFeedback() {
  return useMutation({
    mutationFn: (data: FeedbackIn) => getFeedback().sendFeedback(data),
    onError: (error) => {
      const message =
        getApiError(error)?.code === 'rate_limited'
          ? 'Ai trimis prea multe mesaje. Încearcă din nou peste câteva minute.'
          : getCodedErrorMessage(error, 'Nu am putut trimite mesajul. Încearcă din nou.')
      showToast(message, { tone: 'danger' })
    },
  })
}
