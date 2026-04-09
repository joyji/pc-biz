<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {Radio} from 'ant-design-vue';
import {calcR1, calcR2, obtainExptCode, optCalc, OPTS, radioArr, radioArr2, tabBCalc, tabBI} from './tool';

const props = defineProps(["isEdit", "exptZh", "tabK", "tabV", "bodyK", "bodyV", "treeReady"])
const _this = getCurrentInstance().proxy;
_this.allTabItem = [];
_this.tabHV = [];
_this.tabBV = [];
_this.activeTabN = '';
_this.position = 0;
_this.isEditThis = props.isEdit

const txtRef = ref(null)
const {_prefix} = inject('GLOBAL_CONFIG')

const state = reactive({
  dataSource: [],
  activeTab: '',
  tabHead: [],
  tabBody: [],
  radioV1: '',
  radioV2: '',
  exptV: props.exptZh || '',

});
onMounted(() => {
  const {tabK, tabV, bodyK, bodyV} = props;
  _this.$rest.post('/warn/getAllFnastatSubjectByClass', {
    fnastatClass: 'FS000'
  }).then(result => {
    const defaultList = result[0].children.map(item => ({
      bodyK: item[bodyK],
      bodyV: item[bodyV],
      selected: false
    }));
    _this.allTabItem = result.reduce((preV, curV) => {
      return preV.concat(curV.children);
    }, []);
    _this.tabHV = result.map(item => item[tabV]);
    _this.tabBV = defaultList.map(item => item.bodyV);
    _this.activeTabN = result[0][tabV];
    state.activeTab = result[0][tabK];
    state.dataSource = result;
    state.tabHead = result.map(item => {
      return {
        tabK: item[tabK],
        tabV: item[tabV],
        fnastatClass: item.fnastatClass,
        'fnastatUnifiedCode': item.fastUnifiedCode
      };
    });
    state.tabBody = defaultList;
  });
  const ready = {
    expressCode: _getExpressKeys,
    expressContent: _getExpressContent
  };
  props.treeReady && props.treeReady(ready);
})

const _getExpressKeys = () => {
  const {exptV, tabHead} = state;
  return obtainExptCode(exptV, tabHead, _this.allTabItem, props.bodyV, props.bodyK);
}
const _getExpressContent = () => {
  return state.exptV;
}
const _renderH = (tabHead, activeTab) => {
  return tabHead.map(item => {
    const isActive = item.tabK !== activeTab ? 'inactive' : 'active';
    return <span id={item.tabK} key={item.tabK}
                 className={`${_prefix}-expt-header-block ${_prefix}-expt-header-block-${isActive}`}>
                    {item.tabV}
                </span>;
  });
}
const _clickH = (_e) => {
  const _id = _e.target.id;
  const validClass = `${_prefix}-expt-header-block`;
  const unActiveClass = `${_prefix}-expt-header-block-inactive`;
  if (_e.target.className.includes(validClass) && _e.target.className.includes(unActiveClass)) {
    _this.activeTabN = state.tabHead.filter(fit => fit.tabK === _id)[0].tabV;
  }
}
const _renderB = (tabBody) => {
  return tabBody.map(item => {
    const isActive = !item.selected ? 'inactive' : 'active';
    return <span id={item.bodyK} key={item.bodyK}
                 className={`${_prefix}-expt-body-block ${_prefix}-expt-body-block-${isActive}`}>
                    {item.bodyV}
                </span>;
  });
}
const _clickB = (_e) => {
  if (!_this.isEditThis) return;
  const {exptV} = state;
  const _id = _e.target.id;
  const _pos = getCursorP();
  const {
    _tabB,
    _tabIV
  } = tabBI(state.tabBody, _id);
  const validClass = `${_prefix}-expt-body-block`;
  if (_e.target.className.includes(validClass)) {
    const {
      _expt,
      _start
    } = tabBCalc(_pos, exptV, _tabIV);
    state.tabBody = _tabB;
    state.exptV = _expt;
    nextTick(() => {
      setCursorP(_start, _start);
    });
  }
}
const _clickOpt = (_e) => {
  if (!_this.isEditThis) return;
  const _id = _e.target.id.split('_')[1];
  const _pos = getCursorP();
  const validClass = `${_prefix}-expt-opts-block`;
  if (_e.target.className.includes(validClass)) {
    const {
      _expt,
      _start
    } = optCalc(_pos, state.exptV, _id);
    state.exptV = _expt;
    nextTick(() => {
      setCursorP(_start, _start);
    });
  }
}
const _renderA1 = () => {
  return radioArr.map(item => {
    return <Radio key={item.value} value={item.label}>{item.label}</Radio>;
  });
}
const _renderA2 = () => {
  return radioArr2.map(item => {
    return <Radio key={item.value} value={item.label}>{item.label}</Radio>;
  });
}
const radioChange = (_e) => {
  if (!_this.isEditThis) return;
  const _pos = getCursorP();
  const {
    _expt,
    _start
  } = calcR1(_pos, state.exptV, _e.target.value, _this.activeTabN);
  state.radioV1 = _e.target.value;
  state.exptV = _expt;
  state.radioV2 = '';
  nextTick(() => {
    setCursorP(_start, _start);
  });
}
const radioChange2 = (_e) => {
  if (!_this.isEditThis) return;
  const _pos = getCursorP();
  const {
    _expt,
    _start
  } = calcR2(_pos, state.exptV, _e.target.value);
  state.radioV2 = _e.target.value;
  state.exptV = _expt;
  state.radioV1 = '';
  nextTick(() => {
    setCursorP(_start, _start);
  });
}
const _renderOpt = () => {
  return OPTS.map(item => {
    return (
      <span id={`${item.code}_${item.value}`} key={item.code}
        className={_this.isEditThis ? `${_prefix}-expt-opts-block` : `${_prefix}-expt-opts-block-no`}>
          {item.value}
      </span>
    );
  });
}
const setCursorP = (_start = 0, _end = 0) => {
  txtRef.value.focus();
  txtRef.value.setSelectionRange(_start, _end);
}
const getCursorP = () => {
  return {
    _start: txtRef.value.selectionStart,
    _end: txtRef.value.selectionEnd
  };
}
const areaChange = (_e) => {
  state.exptV = _e.target.value;
}

const render = () => {
  const {
    dataSource,
    tabHead,
    activeTab,
    tabBody,
    radioV1,
    radioV2,
    exptV
  } = state;
  if (!(dataSource.length > 0)) {
    return null;
  }
  return <div class={`${_prefix}-expt`}>
    <div class={`${_prefix}-expt-header`} onClick={_clickH}>
      {_renderH(tabHead, activeTab)}
    </div>
    <div class={`${_prefix}-expt-body`}>
      <div class={`${_prefix}-expt-body-left`} onClick={_clickB}>
        {_renderB(tabBody)}
      </div>
      <div class={`${_prefix}-expt-body-right`}>
        <div class={`${_prefix}-expt-body-right-top`}>
          <Radio.Group onChange={radioChange} value={radioV1} disabled={!_this.isEditThis}>
            {_renderA1()}
          </Radio.Group>
          <Radio.Group onChange={radioChange2} value={radioV2} disabled={!_this.isEditThis}>
            {_renderA2()}
          </Radio.Group>
        </div>
        <div class={`${_prefix}-expt-body-right-opts`} onClick={_clickOpt}>
          {_renderOpt()}
        </div>
      </div>
    </div>
    <textarea
        ref={txtRef}
        class={`${_prefix}-expt-footer`}
        onChange={areaChange}
        value={exptV}
        disabled={!_this.isEditThis}
    />
  </div>;
}

</script>
<style lang='less'>
@import './index.less';

</style>
