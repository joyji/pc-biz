<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
  const COMPONENT_NAME = 'RoVideoPlayer'

  defineOptions({
      name: COMPONENT_NAME
  })

const props = defineProps({
  // 视频地址
  videoUrl: String,
  // 视频封面图
  poster: String,
  // 视频宽度
  width: {
    type: [String, Number],
    default: '100%'
  },
  // 视频高度
  height: {
    type: [String, Number],
    default: 'auto'
  }
});

const render = () => {
  const src = props.videoUrl;
  
  return (
    <div class="videoBox">
      <video
        autoplay
        controls
        playsinline
        controlslist="nodownload noplaybackrate"
        poster={props.poster}
        width={props.width}
        height={props.height}
      >
        <source src={src} />
        您的浏览器不支持 HTML5 视频播放，请升级浏览器或下载视频观看。
      </video>
    </div>
  );
};
</script>

<style lang="less">
.videoBox {
  margin-top: 10px;
  width: 100%;
  display: flex;
  justify-content: center;
  height: fit-content;
  background-color: #000;

  video {
    max-width: 100%;
    max-height: 600px;
    object-fit: contain;
  }
}
</style>