<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useCropperLogic } from '../composables/useCropperLogic'
import SelectionArea from './SelectionArea.vue'

// Состояние для хранения путей к изображениям и итогового размера
const imageSrc = ref<string | null>(null)
const croppedImage = ref<string | null>(null)
const croppedSize = reactive({ w: 0, h: 0 })

// Подключаем логику из useCropperLogic
const {
  imageRef, cropRect, isSelecting, naturalSize, selectionDimensions, scale,
  onImageLoad, resetRect, startSelection, updateSelection, endSelection
} = useCropperLogic()

// Обработка выбора файла
const onFileChange = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) {
    imageSrc.value = URL.createObjectURL(file)
    croppedImage.value = null // Сброс результата обрезанного изображения при выборе нового
    resetRect()
  }
}

// Обрезка изображения через
const crop = () => {
  const img = imageRef.value
  if (!img || cropRect.w === 0) return

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  // Масштабы из useCropperLogic
  const { x: sX, y: sY } = scale.value

  // Устанавливаем размер холста равным реальным пикселям выделения
  canvas.width = cropRect.w * sX
  canvas.height = cropRect.h * sY

  if (ctx) {
    ctx.drawImage(
      img,
      cropRect.x * sX, // Координата X в оригинале
      cropRect.y * sY, // Координата Y в оригинале
      cropRect.w * sX, // Сколько захватить ширины
      cropRect.h * sY, // Сколько захватить высоты
      0, 0,  // Ложим в верхний левый угол холста
      canvas.width, // Итоговая ширина на холсте
      canvas.height // Итоговая высота на холсте
    )
    croppedImage.value = canvas.toDataURL('image/jpeg', 0.9)
    croppedSize.w = Math.round(canvas.width)
    croppedSize.h = Math.round(canvas.height)
  }
}

// Скачивание оберзанного изображения
const downloadImage = () => {
  if (!croppedImage.value) return
  const link = document.createElement('a')
  link.download = `crop_${Date.now()}.jpg`
  link.href = croppedImage.value
  link.click()
}
</script>

<template>
  <section class="section cropper">
    <div class="cropper__actions">
      <h1 class="cropper__title">Select an image:</h1>
      <label class="button">
        Browse files
        <input class="cropper__choose-button" type="file" @change="onFileChange" accept="image/*" hidden />
      </label>

      <div class="cropper__size" v-if="imageSrc">
        <span class="cropper__size-info">
          Original: <b>{{ naturalSize.w }} × {{ naturalSize.h }} px</b>
        </span>
        <span class="cropper__size-info">
          Selected: <b>{{ selectionDimensions }}</b>
        </span>
      </div>
    </div>

    <div
      class="cropper__image-wrapper"
      v-if="imageSrc"
      @mousedown="startSelection"
      @mousemove="updateSelection"
      @mouseup="endSelection"
      @mouseleave="endSelection"
    >
      <img
        class="cropper__source-image"
        :src="imageSrc"
        ref="imageRef"
        @load="onImageLoad"
        draggable="false"
        alt=""
      />
      <SelectionArea
        v-if="isSelecting || cropRect.w > 0"
        v-bind="cropRect"
      />
    </div>

    <button
      class="cropper__crop-button button"
      v-if="imageSrc"
      @click="crop"
      :disabled="cropRect.w < 10"
    >
      Crop
    </button>

    <div class="cropper__result" v-if="croppedImage">
      <h2 class="cropper__title">Result:</h2>
      <img
        class="cropper__result-image"
        :src="croppedImage"
        alt=""
      />
      <div class="cropper__actions">
        <span class="cropper__size-info">
          Final size: <b>{{ croppedSize.w }} × {{ croppedSize.h }} px</b>
        </span>
        <button class="button" @click="downloadImage">Download</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cropper {
  display: flex;
  flex-direction: column;
  align-items: start;
  gap: 1.5rem;
}

.cropper__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.cropper__size {
  display: flex;
  gap: 1rem;
}

.cropper__image-wrapper {
  position: relative;
  display: flex;
  border: var(--border);
  cursor: crosshair;
  user-select: none;
  overflow: hidden;
}

.cropper__result {
  display: grid;
  gap: .75rem;
}

.cropper__result-image {
  max-width: 100%;
  border: var(--border);
}
</style>