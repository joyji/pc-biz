<template>
    <component :is="_renderAudioPlayer"/>
</template>
<script setup lang="jsx">
import { Row, Col, Slider, Select } from 'ant-design-vue'
import { Icon } from '..'
const { proxy } = getCurrentInstance()
const _this = proxy
const { Option } = Select
const props = defineProps({
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: '100%'
  },
  name: {
    type: String,
    default: ''
  },
  src: String
})
const state = reactive({
  rateList: [1.0, 1.25, 1.5, 2.0],
  isPlay: false,
  isMuted: false,
  volume: 100,
  allTime: 0,
  currentTime: 0
})
_this.tempVolume = 100
const formatSecond = (time) => {
  const second = Math.floor(time % 60)
  const minite = Math.floor(time / 60)
  return `${minite}:${second >= 10 ? second : `0${second}`}`
}

const onCanPlay = () => {
  state.allTime = _this.audioDom.duration
}

const playAudio = () => {
  if (state.allTime !== 0) {
    _this.box.style.animationPlayState = 'running'
    _this.audioDom.play()
    state.isPlay = true
  }
}

const pauseAudio = () => {
  _this.box.style.animationPlayState = 'paused'
  _this.audioDom.pause()
  state.isPlay = false
}

const onMuteAudio = () => {
  if (state.volume !== 0) {
    _this.audioDom.volume = 0
    state.isMuted = true
    state.volume = 0
  } else {
    _this.audioDom.volume = _this.tempVolume / 100
    state.isMuted = _this.tempVolume === 0
    state.volume = _this.tempVolume
  }
}

const changeTime = (value) => {
  pauseAudio()
  state.currentTime = value
  _this.audioDom.currentTime = value
  if (value === _this.audioDom.duration) {
    state.isPlay = false
  }
}

const afterChangeTime = () => {
  playAudio()
}

const onTimeUpdate = () => {
  state.currentTime = _this.audioDom.currentTime
  if (_this.audioDom.currentTime === _this.audioDom.duration) {
    state.isPlay = false
  }
}

const changeVolume = (value) => {
  const isMuted = value === 0
  _this.audioDom.volume = value / 100
  _this.tempVolume = value
  state.volume = value
  state.isMuted = isMuted
}

const changePlayRate = (num) => {
  _this.audioDom.playbackRate = num
  state.playRate = num
}

const clickImgbox = () => {
  const status = _this.box.style.animationPlayState
  if (status === '' || status === 'paused') {
    playAudio()
  } else {
    pauseAudio()
  }
}

const onAudioEnd = () => {
  _this.box.style.animationPlayState = 'paused'
}

const _renderAudioPlayer = () => {
  return (
            <div class="audio-container" style={{ width: props.width, height: props.height, position: 'relative' }}>
                <div class="audio-container-top">
                    <div id="imgbox" ref={instance => (_this.box = instance)} onClick={clickImgbox}/>
                </div>
                <div class="audio-container-bottom">
                    <Row>
                        <Col span={24}>
                            <span class="audio-name">{props.name}</span>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={1} class="audio-player-btn">
                            <audio
                                src={props.src}
                                ref={(audio) => { _this.audioDom = audio }}
                                preload={'auto'}
                                onCanPlay={onCanPlay}
                                onTimeUpdate={onTimeUpdate}
                                onEnded={onAudioEnd}
                            >
                                <track src={props.src} kind="captions" />
                            </audio>
                            <div style={{ margin: '5px 0 0 0' }}>
                                {state.allTime === 0
                                  ? <span><Icon type="loading" style={{ fontSize: '28px' }}/></span>
                                  : <span>{state.isPlay
                                    ? (
                                    <Icon type="pause" onClick={pauseAudio} style={{ fontSize: '28px' }} />
                                      )
                                    : (
                                    <Icon type="caret-right" onClick={playAudio} style={{ fontSize: '28px' }} />
                                      )}</span>}
                            </div>
                        </Col>
                        <Col span={1} class="audio-player-btn">
                            <div style={{ fontSize: '16px', margin: '5px 20px 0 0' }}>
                                <span >
                                    {formatSecond(state.currentTime) + '/' + formatSecond(state.allTime)}
                                </span>
                            </div>
                        </Col>
                        <Col span={18}>
                            <Slider
                                max={state.allTime}
                                value={state.currentTime}
                                onChange={changeTime}
                                onAfterChange={afterChangeTime}
                                tooltipVisible={false}
                                step={0.01}
                            />
                        </Col>
                        <Col span={1} class="audio-player-btn">
                            <div style={{ fontSize: '16px', margin: '5px 10px 0 40px' }}>
                                <Icon type="sound" style={{ fontSize: '28px', color: state.isMuted ? 'grey' : 'black' }} onClick={onMuteAudio} />
                            </div>
                        </Col>
                        <Col span={1} >
                            <Slider
                                onChange={changeVolume}
                                max={100}
                                value={state.volume}
                                tooltipVisible={false}
                                step={0.01}
                            />
                        </Col>
                        <Col span={1} class="audio-player-btn">
                            <div style={{ margin: '5px 0 0 60px' }}>
                                <Select style={{ width: 110, fontSize: '15px' }} defaultValue={state.rateList[0] + '倍速'}>
                                    {state.rateList.map((item, index) => {
                                      return <Option onClick={() => changePlayRate(item)} value={item} key={index}>{item}倍速</Option>
                                    })}
                                </Select>
                            </div>
                        </Col>
                    </Row>
                </div>
            </div>
  )
}
</script>
<style lang="less">
    @import url("./style/AudioPlayer.less");
</style>
