<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["audioUrl"]);
const render = () => {
  return (
    <div class="audioBox">
      <audio autoplay="" controls="" playsinline="" controlslist="nodownload noplaybackrate" >
        <source src={props.audioUrl} />
      </audio>
    </div>
  );
};
</script>
<style lang="less">
.audioBox {
  margin-top: 10px;
  width: 100%;
  display: flex;
  justify-content: center;
  height: fit-content;

  audio {
    width: 400px;
  }
}
</style>
