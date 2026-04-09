<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { DetailInfo } from "@amix/components"
const props = defineProps(["param", "readOnly"]);
const _this = getCurrentInstance().proxy;

const text1 = '示例：\n现场访谈X-X点上门客户约XX人；\n现场查看设备开工率约XX%';
const text2 = '示例：\n口腔：正畸XXX元，种植XX元；\n医美：渠道收入XXX元，直客收入XXX元；\n其他行业：销售收入XXX元；\n要求至少查看近半年收费系统并拍照，如无法取得需说明情况';
const text3 = '示例：\n回访时点账面现金XXX，日均留存XXX。\n尽量收集近半年银行流水'
const text4 = '示例：\n融资租赁XX笔，XXX元；\n银行贷款XX笔，XXX元；\n民间借贷XX笔，XXX元；\n要求验证中登查询记录';

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;

  if (props.readOnly) {
    _this.voInfo.setValueReadonly('passengerFlow', true);
    _this.voInfo.setReadingMode('passengerFlow', true);
    _this.voInfo.setValueReadonly('income', true);
    _this.voInfo.setReadingMode('income', true);
    _this.voInfo.setValueReadonly('paidAmt', true);
    _this.voInfo.setReadingMode('paidAmt', true);
    _this.voInfo.setValueReadonly('cashRetention', true);
    _this.voInfo.setReadingMode('cashRetention', true);
    _this.voInfo.setValueReadonly('debt', true);
    _this.voInfo.setReadingMode('debt', true);


    _this.voInfo.setReadingMode('paidSalary', true);
    _this.voInfo.setReadingMode('paidHouseRent', true);
    _this.voInfo.setReadingMode('paidFinacing', true);
    _this.voInfo.setReadingMode('paidPurchase', true);
  }

  // placeholder 自定义换行
  _this.voInfo.setItemTemplate("passengerFlow", (text, record, index) => {
    return (
      <TextArea rows={4} placeholder={text1} value={text} style={{ width: '100%' }} />
    )
  })

  _this.voInfo.setItemTemplate("income", (text, record, index) => {
    return (
      <TextArea rows={4} placeholder={text2} value={text} style={{ width: '100%' }} />
    )
  })

  _this.voInfo.setItemTemplate("cashRetention", (text, record, index) => {
    return (
      <TextArea rows={4} placeholder={text3} value={text} style={{ width: '100%' }} />
    )
  })
  _this.voInfo.setItemTemplate("debt", (text, record, index) => {
    return (
      <TextArea rows={4} placeholder={text4} value={text} style={{ width: '100%' }} />
    )
  })

  if (!props.readOnly) {
    _this.voInfo.setItemTemplate("paidAmt", (text, record, index) => {
      return (

        <div style={{ width: '100%' }}>
          <Currency reading={false} decimalDigits={1} suffix={'元'} value={text} onChange={amtChange} />
          <div style={{ fontSize: '12px', color: 'red' }}>尽量收集近半年银行流水</div>
        </div>
      );
    });
  }

  _this.voInfo.addValidate('paidAmtValidate', (value, object) => {
    return new Promise((resolve, reject) => {
      const reg = /^\d+(\.\d+)?$/;
      const match = new RegExp(reg);
      if (match.test(value)) {
        resolve({ passed: true })
      } else {
        resolve({
          passed: false,
          message: '金额不能为负数！'
        })

      }
    })
  });
};

const dataReady = async (voinfo) => {
  const value = _this.voInfo.getValue("paidAmt");
  amtChange(value);
};

const amtChange = (value) => {
  _this.voInfo.setValue('paidAmt', value)
  if (value != null && value > 0) {
    _this.voInfo.setItemVisible('paidSalary', true);
    _this.voInfo.setItemVisible('paidHouseRent', true);
    _this.voInfo.setItemVisible('paidFinacing', true);
    _this.voInfo.setItemVisible('paidPurchase', true);

    _this.voInfo.setItemRequired('paidSalary', true);
    _this.voInfo.setItemRequired('paidHouseRent', true);
    _this.voInfo.setItemRequired('paidFinacing', true);
    _this.voInfo.setItemRequired('paidPurchase', true);
  } else {
    _this.voInfo.setItemVisible('paidSalary', false);
    _this.voInfo.setItemVisible('paidHouseRent', false);
    _this.voInfo.setItemVisible('paidFinacing', false);
    _this.voInfo.setItemVisible('paidPurchase', false);

    _this.voInfo.setItemRequired('paidSalary', false);
    _this.voInfo.setItemRequired('paidHouseRent', false);
    _this.voInfo.setItemRequired('paidFinacing', false);
    _this.voInfo.setItemRequired('paidPurchase', false);
  }
}

const handleSave = (isNoValidate) => {
  return new Promise((resolve, reject) => {
    if (isNoValidate) {
      _this.voInfo.saveData(null, null, isNoValidate).then((res) => {
        resolve && resolve(res);
      }).catch((e) => {
        reject && reject(e);
      });
    } else {
      _this.voInfo.validate((error) => {
        if (!error) {
          _this.voInfo.saveData().then((res) => {
            resolve && resolve(res);
          }).catch((e) => {
            reject && reject(e);
          });
        } else {
          reject && reject(error);
        }
      });
    }
  });
  // return new Promise((resolve, reject) => {
  //   _this.voInfo.saveData().then((res) => {
  //       resolve && resolve(res);
  //     }).catch((e) => {
  //       reject && reject(e);
  //     });
  // });
};


const handleValidate = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate((error) => {
      if (error) {
        reject && reject(error);
      } else {
        resolve && resolve(true);
      }
    });
  });
};

const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="custfollowup-BusinessSituationInfo"
        params={{ id: props.param.id }}
        contextPath="after"
        saveMessageEnable={false}
        formReady={formReady}
        dataReady={dataReady}
      />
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
</style>
