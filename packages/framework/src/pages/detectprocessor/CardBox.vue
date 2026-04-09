<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import successImg from './success.png';

let _this  = getCurrentInstance().proxy
const props = defineProps(['closeIcon', 'modalCache'])

const parseUrl = () => {
  const hash = window.location.hash;
  let paramStr = '';
  let param = {};
  try {
    paramStr = decodeURIComponent(atob(hash.split('?')[1]));
    param = (paramStr && JSON.parse(paramStr)) || {};
  } catch (e) {
    console.log(langData.base.appframe.common.browserParmException, e)
  }
  return param.__id;
};

const state = reactive({
  text: '刷新',
  forbidItem: props.modalCache.detcMap.get(parseUrl()).forbidItem() || [],
  passed: false
})

const handleCardBtnClick = () => {
  const { start, forbidItem = [] } = props.modalCache.detcMap.get(parseUrl());
  const blockInst = props.modalCache.blockInst.get(parseUrl());
  state.text = '检测中'
  const getNewResults = async () => {
    await start();
    _this.timer = setTimeout(() => {
      state.text = '刷新'
      state.forbidItem = forbidItem()
    }, 1000)
  }
  // 暂存方法
  blockInst?.saveTempInfo ?
      blockInst.saveTempInfo((err, value) => {
        if (!err) {
          getNewResults();
        }
      }) :
      getNewResults();
}
const closeIconClick = () => {
  const { closeIcon } = props;
  closeIcon && closeIcon()
}

onBeforeUnmount(() => {
  clearTimeout(_this.timer);
  clearTimeout(_this.passedTimer);
})

const scrollToAnchor = (id) => {
  const { detectorArray, processor } = props.modalCache.config.get(parseUrl());
  if (id.length) {
    const ret = [];
    for (let i = 0; i < detectorArray.length; i++) {
      if (id === detectorArray[i].detectorId) {
        ret.push(detectorArray[i])
      }
    }
    if (ret.length) {
      if (ret[0].type === 'info') {
        ret[0].hightLight({ id: ret[0].id, deteId: parseUrl(), parseUrl })
      }
      if (ret[0].type === 'link') {
        ret[0].backToElement(ret[0].url, ret[0].urlName, ret[0].param)
      } else if (ret[0].type === 'Processlink') {
        const links = processor.getLinks();
        links.map(link => {
          if (link.id === ret[0].linkId) {
            processor._linkClick(link);
          }
        })
      } else {
        ret[0].backToElement({ id: ret[0].id, deteId: parseUrl(), parseUrl })
      }
    }
  }
}
const getCardLinks = () => {
  if (!state.forbidItem.length) {
    _this.passedTimer = setTimeout(() => {
      state.passed = true
    },1000)
    return <img src={successImg} className='success'/>;
  }
  return (
      state.text === '检测中' ?
          <div className="innerCardboxSpin"><Spin spinning /></div> :
          state.forbidItem.map((v, index) => {
            // 过滤掉大数据检测项
            if (v.itemCode.indexOf("_BD") < 0) {
              return (
                  <Tooltip title={v.messageResults[0] || null} key={'card' + index}>
                    <a
                        onClick={() => scrollToAnchor(v.itemCode)}
                        className='link'
                    >
                      {v.itemName}
                    </a>
                  </Tooltip>
              )
            }
            return null;
          })

  )
}
const render = () => {
  return (
      <section className="innerCardbox">
        <div className="innerCardboxHeader">
          <Icon type="exclamation-circle" className="tip" />
          <span>{!state.forbidItem.length ? '通过' : '未通过部分'}</span>
          <Icon type="Icon-Modal-Delete-Nomal" onClick={closeIconClick} style={{fontSize: '12px'}}/>
        </div>
        <>
          {
            getCardLinks()
          }
        </>
        <div>
          <Button
              type="primary"
              ref={inst => _this.instance = inst}
              style={{ float: 'right', margin: '6px 0' }}
              loading={state.text === '检测中'}
              onClick={handleCardBtnClick}

          >
            {state.text}
          </Button>
        </div>
      </section>
  )
}
</script>

<style lang="less">
@import "./style.less";
</style>
