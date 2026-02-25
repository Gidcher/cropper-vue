<template>
  <section class="section cropper">
    <div class="cropper__actions">
      <h1 class="cropper__title">Select an image:</h1>
      <label class="button">
        Browse files
        <input
            class="cropper__choose-button"
            type="file"
            @change="onFileChange"
            accept="image/*"
            hidden
        />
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
      />
      <div
          class="cropper__selection-area"
          v-if="isSelecting || cropRect.w > 0"
          :style="selectionStyle"
      ></div>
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
      <img class="cropper__result-image" :src="croppedImage" />
      <div class="cropper__actions">
        <span class="cropper__size-info">
         Final size: <b>{{ croppedSize.w }} × {{ croppedSize.h }} px</b>
        </span>
        <button class="button" @click="downloadImage">Download</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const imageSrc = ref<string | null>(null);
const croppedImage = ref<string | null>(null);
const imageRef = ref<HTMLImageElement | null>(null);
const isSelecting = ref(false);

const naturalSize = reactive({ w: 0, h: 0 });
const croppedSize = reactive({ w: 0, h: 0 });
const cropRect = reactive<Rect>({ x: 0, y: 0, w: 0, h: 0 });
const startPos = { x: 0, y: 0 };

const onFileChange = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) {
    imageSrc.value = URL.createObjectURL(file);
    croppedImage.value = null;
    resetRect();
  }
};

const onImageLoad = () => {
  if (imageRef.value) {
    naturalSize.w = imageRef.value.naturalWidth;
    naturalSize.h = imageRef.value.naturalHeight;
  }
};

const resetRect = () => {
  cropRect.x = 0; cropRect.y = 0; cropRect.w = 0; cropRect.h = 0;
};

const startSelection = (e: MouseEvent) => {
  isSelecting.value = true;
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  startPos.x = e.clientX - rect.left;
  startPos.y = e.clientY - rect.top;

  cropRect.x = startPos.x;
  cropRect.y = startPos.y;
  cropRect.w = 0;
  cropRect.h = 0;
};

const updateSelection = (e: MouseEvent) => {
  if (!isSelecting.value) return;

  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const currentX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
  const currentY = Math.max(0, Math.min(e.clientY - rect.top, rect.height));

  cropRect.x = Math.min(currentX, startPos.x);
  cropRect.y = Math.min(currentY, startPos.y);
  cropRect.w = Math.abs(currentX - startPos.x);
  cropRect.h = Math.abs(currentY - startPos.y);
};

const endSelection = () => {
  isSelecting.value = false;
};

const selectionStyle = computed(() => ({
  left: `${cropRect.x}px`,
  top: `${cropRect.y}px`,
  width: `${cropRect.w}px`,
  height: `${cropRect.h}px`,
}));

const selectionDimensions = computed(() => {
  if (!imageRef.value || cropRect.w === 0) return '0 × 0 px';
  const scaleX = naturalSize.w / imageRef.value.clientWidth;
  const scaleY = naturalSize.h / imageRef.value.clientHeight;
  return `${Math.round(cropRect.w * scaleX)} × ${Math.round(cropRect.h * scaleY)} px`;
});

const crop = () => {
  const img = imageRef.value;
  if (!img || cropRect.w === 0) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  const scaleX = naturalSize.w / img.clientWidth;
  const scaleY = naturalSize.h / img.clientHeight;

  canvas.width = cropRect.w * scaleX;
  canvas.height = cropRect.h * scaleY;

  if (ctx) {
    ctx.drawImage(
        img,
        cropRect.x * scaleX, cropRect.y * scaleY,
        cropRect.w * scaleX, cropRect.h * scaleY,
        0, 0,
        canvas.width, canvas.height
    );
    croppedImage.value = canvas.toDataURL('image/jpeg', 0.9);
    croppedSize.w = Math.round(canvas.width);
    croppedSize.h = Math.round(canvas.height);
  }
};

const downloadImage = () => {
  if (!croppedImage.value) return;
  const link = document.createElement('a');
  link.download = `crop_${Date.now()}.jpg`;
  link.href = croppedImage.value;
  link.click();
};
</script>

<style>
:root {
  --color-white: #ffffff;
  --color-black: #282828;
  --color-gray: #ececec;
  --color-dark-gray: #595959;

  --padding-X: 1rem;
  --padding-Y: 1rem;

  --border: 2px solid var(--color-gray);
  --border-dashed: 2px dashed var(--color-gray);

  font-family: "Calibri", sans-serif;
}

body {
  color: var(--color-white);
  background-color: var(--color-black);
  font-size: 1rem;
}

.section {
  padding-inline: var(--padding-X);
  padding-block: var(--padding-Y);
}

.button {
  display: inline-block;
  color: inherit;
  background-color: var(--color-dark-gray);
  border: var(--border);
  border-radius: 1rem;
  padding: 0.75rem 1.5rem;
  cursor: pointer;

  &:hover {
    opacity: 0.8;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}

.cropper {
  display: flex;
  flex-direction: column;
  justify-content: start;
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
  display: inline-block;
  border: var(--border);
  cursor: crosshair;
  user-select: none;
  overflow: hidden;
}

.cropper__selection-area {
  position: absolute;
  border: var(--border-dashed);
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 0 10000px rgba(0, 0, 0, 0.5);
  pointer-events: none;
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