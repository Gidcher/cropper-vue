import { ref, reactive, computed } from 'vue'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export function useCropperLogic() {
  const imageRef = ref<HTMLImageElement | null>(null)
  const isSelecting = ref(false)
  const naturalSize = reactive({ w: 0, h: 0 })
  const cropRect = reactive<Rect>({ x: 0, y: 0, w: 0, h: 0 })
  const startPos = { x: 0, y: 0 }

  // Фиксация рельного размера картинки после её загрузки
  const onImageLoad = () => {
    if (imageRef.value) {
      naturalSize.w = imageRef.value.naturalWidth
      naturalSize.h = imageRef.value.naturalHeight
    }
  }

  // Сброс координат рамки
  const resetRect = () => {
    Object.assign(cropRect, { x: 0, y: 0, w: 0, h: 0 })
  }

  // Расчет коэффициента масштабирования
  const scale = computed(() => {
    const img = imageRef.value
    if (!img) return { x: 1, y: 1 }
    return {
      x: naturalSize.w / img.clientWidth,
      y: naturalSize.h / img.clientHeight
    }
  })

  // Начало выделения, точка клика
  const startSelection = (e: MouseEvent) => {
    isSelecting.value = true
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    startPos.x = e.clientX - rect.left
    startPos.y = e.clientY - rect.top

    Object.assign(cropRect, { x: startPos.x, y: startPos.y, w: 0, h: 0 })
  }

  // Обновление рамки при движении мышки
  const updateSelection = (e: MouseEvent) => {
    if (!isSelecting.value) return

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()

    // Ограничиваем курсор границами изображения
    const currentX = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
    const currentY = Math.max(0, Math.min(e.clientY - rect.top, rect.height))

    // Рассчёт положения и размера (Math.min позволяет тянуть рамку в любую сторону)
    cropRect.x = Math.min(currentX, startPos.x)
    cropRect.y = Math.min(currentY, startPos.y)
    cropRect.w = Math.abs(currentX - startPos.x)
    cropRect.h = Math.abs(currentY - startPos.y)
  }

  // Текстовое отображение размеров выделения в пикселях
  const selectionDimensions = computed(() => {
    if (!imageRef.value || cropRect.w === 0) return '0 × 0 px'
    return `${Math.round(cropRect.w * scale.value.x)} × ${Math.round(cropRect.h * scale.value.y)} px`
  })

  return {
    imageRef, isSelecting, naturalSize, cropRect, selectionDimensions, scale,
    onImageLoad, resetRect, startSelection, updateSelection,
    endSelection: () => { isSelecting.value = false }
  }
}