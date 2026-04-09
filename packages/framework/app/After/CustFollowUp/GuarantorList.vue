<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(['param', "readOnly"]);
const _this = getCurrentInstance().proxy;

const personFormReady = async (volist) => {
  _this.personVolist = volist;
 
  if (!props.readOnly) {
    _this.personVolist.setColumnsEditMode(['businessSituation', 'incomeDebt', 'guaranteeCapacityAnalysis'])
  }else{
    _this.personVolist.setColumnTemplate('businessSituation', (text) => {
    return <div className='over-text'><span>{text}</span></div>
  })
  _this.personVolist.setColumnTemplate('incomeDebt', (text) => {
    return <div className='over-text'><span>{text}</span></div>
  })
  _this.personVolist.setColumnTemplate('guaranteeCapacityAnalysis', (text) => {
    return <div className='over-text'><span>{text}</span></div>
  })
  }
};

const compFormReady = async (volist) => {
  _this.compVolist = volist;

  if (!props.readOnly) {
    _this.compVolist.setColumnsEditMode(['businessSituation', 'incomeDebt', 'guaranteeCapacityAnalysis'])
  }else{
    _this.compVolist.setColumnTemplate('businessSituation', (text) => {
    return <div className='over-text'><span>{text}</span></div>
  })
  _this.compVolist.setColumnTemplate('incomeDebt', (text) => {
    return <div className='over-text'><span>{text}</span></div>
  })
  _this.compVolist.setColumnTemplate('guaranteeCapacityAnalysis', (text) => {
    return <div className='over-text'><span>{text}</span></div>
  })
  }

};

const personDataReady = () => {
  // contractNo 业务合同编号
  _this.personVolist.setColumnTemplate('contractNo', (text) => {
    if (text) {
      const ids = text && text.split(',');
      return h('div', { className: 'no-box' }, ids.map((item, i) => {
        return h('div', {innerHTML: item })
      }))
    } else {
      return text
    }
  });
}

const compDataReady = () => {
  // contractNo 业务合同编号
  _this.compVolist.setColumnTemplate('contractNo', (text) => {
    if (text) {
      const ids = text && text.split(',');
      return h('div', { className: 'no-box' }, ids.map((item, i) => {
        return h('div', {innerHTML: item })
      }))
    } else {
      return text
    }
  });
}

const handleSave = (isNoValidate) => {
  return new Promise((resolve, reject) => {
    Promise.all([
      _this.personVolist.saveData(null, null, isNoValidate),
      _this.compVolist.saveData(null, null, isNoValidate)
    ]).then((res) => {
      resolve && resolve(res);
    }).catch((e) => {
      reject && reject(e);
    })
  });
};


const handleValidate = () => {
  return new Promise((resolve, reject) => {
    Promise.all([
      new Promise((resolve, reject) => {
        if (_this.personVolist.getData().length > 0) {
          _this.personVolist.validate('custfollowup-PersonGuarantorList', _this.personVolist.getData(), (error) => {
            if (error) {
              reject && reject(error);
            } else {
              resolve && resolve(true);
            }
          })
        } else {
          resolve && resolve(true);
        }
      }),
      new Promise((resolve, reject) => {
        if (_this.compVolist.getData().length > 0) {
          _this.compVolist.validate('custfollowup-CompGuarantorList', _this.compVolist.getData(), (error) => {
            if (error) {
              reject && reject(error);
            } else {
              resolve && resolve(true);
            }
          })
        } else {
          resolve && resolve(true);
        }
      })
    ]).then((res) => {
      resolve && resolve(res);
    }).catch((e) => {
      reject && reject(e);
    })
  });
};


const render = () => {
  return (
    <div>
      <Fieldset legend="个人担保">
        <DataTable
          dataFormId="custfollowup-PersonGuarantorList"
          formReady={personFormReady}
          dataReady={personDataReady}
          saveMessageEnable={false}
          contextPath="after"
          params={{
            id: props.param.id,
            type: '1'
          }}
        />
      </Fieldset>

      <Fieldset legend="企业担保">
        <DataTable
          dataFormId="custfollowup-CompGuarantorList"
          formReady={compFormReady}
          dataReady={compDataReady}
          saveMessageEnable={false}
          contextPath="after"
          params={{
            id: props.param.id,
            type: '2'
          }}
        />
      </Fieldset>
    </div>
  );
};
defineExpose({ handleSave, handleValidate });
</script>
<style lang="less">
.inputBox {
  position: relative;
}

.custom-placeholder {
  position: absolute;
  top: 8px;
  left: 12px;
  color: #aaa;
  white-space: pre-wrap;
  pointer-events: none;
  z-index: 10;
}

.over-text {
  width: 400px;
  max-height: 110px;
  overflow-x: hidden;
  overflow-y: auto;
  line-height: 22px;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}

.no-box {
  max-height: 70px;
  overflow-y: auto;
}
</style>
