<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>
import { Button, Input } from '@amix/components'
import { Steps } from 'ant-design-vue';
import { reactive } from 'vue';
const _this = getCurrentInstance().proxy;
const state = reactive({
  current: 0,
  text: ''
})
const inputRef = ref()
const handlezzwjFile = () => {

  _this.$rest.post(`/custInfo/uploadCustFile`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '发起失败');
  })
};

const handlekhhtwjFile = () => {

  // _this.$rest.post(`/custInfo/uploadCustFile`, {}, null, 'cust').then((res) => {

  // }).catch(e => {
  //     _this.$Message.error(e.message || '发起失败');
  // })
};

const handlexmwjFile = () => {

  // _this.$rest.post(`/custInfo/uploadCustFile`, {}, null, 'cust').then((res) => {

  // }).catch(e => {
  //     _this.$Message.error(e.message || '发起失败');
  // })
};

const handlehtwjFile = () => {

  // _this.$rest.post(`/custInfo/uploadCustFile`, {}, null, 'cust').then((res) => {

  // }).catch(e => {
  //     _this.$Message.error(e.message || '发起失败');
  // })
};

const handlehtdfwjFile = () => {

  // _this.$rest.post(`/custInfo/uploadCustFile`, {}, null, 'cust').then((res) => {

  // }).catch(e => {
  //     _this.$Message.error(e.message || '发起失败');
  // })
};

const handleqywjFile = () => {

  // _this.$rest.post(`/custInfo/uploadCustFile`, {}, null, 'cust').then((res) => {

  // }).catch(e => {
  //     _this.$Message.error(e.message || '发起失败');
  // })
};

const initPreFile = () => {

  _this.$rest.post(`/pre/initFile`, {}, null, 'pre').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '发起失败');
  })
};

const modifyAddress1Info = () => {

  _this.$rest.post(`/cust/modifyAddress1`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户地址信息转码失败');
  })
};

const modifyAddress2Info = () => {

  _this.$rest.post(`/cust/modifyAddress2`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户地址信息转码失败');
  })
};
const modifyAddress3Info = () => {

  _this.$rest.post(`/cust/modifyAddress3`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户地址信息转码失败');
  })
};
const modifyAddress4Info = () => {

  _this.$rest.post(`/cust/modifyAddress4`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户地址信息转码失败');
  })
};
const modifyAddress5Info = () => {

  _this.$rest.post(`/cust/modifyAddress5`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户地址信息转码失败');
  })
};
const modifyAddress6Info = () => {

  _this.$rest.post(`/cust/modifyAddress6`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户地址信息转码失败');
  })
};
const modifyAddress7Info = () => {

  _this.$rest.post(`/cust/modifyAddress7`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户地址信息转码失败');
  })
};
const modifyAddress8Info = () => {

  _this.$rest.post(`/cust/modifyAddress8`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户地址信息转码失败');
  })
};

const modifyAddress10Info = () => {

  _this.$rest.post(`/cust/modifyAddress10`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户注册地址信息转码失败');
  })
};

const modifyAddress11Info = () => {

  _this.$rest.post(`/cust/modifyAddress11`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '客户注册地址省市区信息转码失败');
  })
};

const modifyRegisterAddressMid = () => {

  _this.$rest.post(`/contract/modifyRegisterAddress`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '联系人注册地址信息转码失败');
  })
};

const modifyMailAddressMid = () => {

  _this.$rest.post(`/contract/modifyMailAddress`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '联系人通讯地址信息转码失败');
  })
};

const modifyPostAddressMid = () => {

  _this.$rest.post(`/contract/modifyPostAddress`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '联系人邮寄地址信息转码失败');
  })
};

const modifyProvinceAddressMid = () => {

  _this.$rest.post(`/contract/modifyProvinceAddress`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '收付信息-对方省份地址信息转码失败');
  })
};

const modifyCityAddressMid = () => {

  _this.$rest.post(`/contract/modifyCityAddress`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '收付信息-对方城市地址信息转码失败');
  })
};

const modifyContactAddressMid = () => {

  _this.$rest.post(`/contract/modifyContactAddress`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '联系人联系地址信息转码失败');
  })
};

const modifyLeaseAddressMid = () => {

  _this.$rest.post(`/contract/modifyLeaseAddress`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '法定代表人住所地信息转码失败');
  })
};

const modifyAddressProd = () => {

  _this.$rest.post(`/prodadd/modifyAddress`, {}, null, 'prod').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '产品地址信息转码失败');
  })
};


const modifyRegisterAddressAfter = () => {

  _this.$rest.post(`/afteradd/modifyRegisterAddress`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '联系人注册地址信息转码失败');
  })
};

const modifyMailAddressAfter = () => {

  _this.$rest.post(`/afteradd/modifyMailAddress`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '联系人通讯地址信息转码失败');
  })
};

const modifyPostAddressAfter = () => {

  _this.$rest.post(`/afteradd/modifyPostAddress`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '联系人邮寄地址信息转码失败');
  })
};

const modifyContactAddressAfter = () => {

  _this.$rest.post(`/afteradd/modifyContactAddress`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '联系人联系地址转码失败');
  })
};

const modifyLeaseAddressAfter = () => {

  _this.$rest.post(`/afteradd/modifyLeaseAddress`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '法定代表人住所地转码失败');
  })
};

const initCustFile = () => {

  _this.$rest.post(`/cust/initFile`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '发起失败');
  })
};

const initFile = () => {

  _this.$rest.post(`/contract/initFile`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '发起失败');
  })
};

const initAfterFile = () => {

  _this.$rest.post(`/afteradd/initFile`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '发起失败');
  })
};

const initAfterELettersFile = () => {

_this.$rest.post(`/afteradd/initELettersFile`, {}, null, 'after').then((res) => {

}).catch(e => {
  _this.$Message.error(e.message || '发起失败');
})
};

const initAuthorizationFile = () => {

  _this.$rest.post(`/cust/initAuthorizationFile`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '发起失败');
  })
};

const initInquirerFile = () => {

  _this.$rest.post(`/cust/initInquirerFile`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '发起失败');
  })
};

const initInvoiceFile = () => {
  _this.$openModal(<Input onChange={(e) => state.text = e.target.value}></Input>, {
    title: '请输入迁移文件数量',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      console.log(state.text);
      _this.$rest.post(`/afteradd/initInvoiceFile/${state.text}`, {}, null, 'after').then((e) => {
        console.log(e);
      })
    }
  })
}

const initInvoiceTaskFile = () => {
  _this.$openModal(<Input onChange={(e) => state.text = e.target.value}></Input>, {
    title: '请输入迁移taskId',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      console.log(state.text);
      _this.$rest.post(`/afteradd/initInvoiceTaskFile/${state.text}`, {}, null, 'after').then((e) => {
        console.log(e);
      })
    }
  })
}

const initOverdue = () => {

  _this.$rest.get(`/qyOverdue/initOverdue`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '逾期初始化失败');
  })
};

const copyrisk = () => {

  _this.$rest.post(`/pre/copyrisk`, {}, null, 'pre').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '风险敞口刷新失败');
  })
};

const copyriskMid = () => {

  _this.$rest.post(`/contract/copyrisk`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '租中风险敞口刷新失败');
  })
};

const modifyDate = () => {

  _this.$rest.post(`/contract/modifyDate`, {}, null, 'mid').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '日期字段刷新失败');
  })
};

const initMajorEvent = () => {

  _this.$rest.post(`/afteradd/initMajorEvent`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '重大事项流程初始化失败');
  })
};

const startCollProcess = () => {

  _this.$rest.post(`/afteradd/startCollProcess`, {}, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '案件催收流程初始化失败');
  })
};

const initProjDocList = () => {

  _this.$rest.post(`/pre/initProjDocList`, {}, null, 'pre').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '项目流程附件文档坑初始化失败');
  })
};

const initSuppAccessDocList = () => {

  _this.$rest.post(`/cust/initSuppAccessDocList`, {}, null, 'cust').then((res) => {

  }).catch(e => {
    _this.$Message.error(e.message || '初始化迁移供应商文档坑失败');
  })

}

const pushContractEAS = () => {
  _this.$openModal(<Input onChange={(e) => state.text = e.target.value}></Input>, {
    title: '请输入业务合同编号',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      console.log(state.text);
      _this.$rest.post(`/afteradd/sendYeCai/${state.text}`, {}, null, 'after').then((e) => {
        console.log(e);
      })
    }
  })
}
const queryCBSResult = () => {
  _this.$openModal(<Input onChange={(e) => state.text = e.target.value}></Input>, {
    title: '请输入支付批次号',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      console.log(state.text);
      _this.$rest.post(`/afteradd/queryCBSResult/${state.text}`, {}, null, 'after').then((e) => {
        console.log(e);
      })
    }
  })
}
const splitCapital = () => {
  _this.$openModal(<Input onChange={(e) => state.text = e.target.value}></Input>, {
    title: '请输入业务合同编号',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      _this.$rest.post(`/afteradd/split/${state.text}`, {}, null, 'after').then((e) => {
        console.log(e);
      })
    }
  })
}

const render = () => {
  let buttonList = [{
    title: '第一步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress1Info}>cust自然人邮寄地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyAddressProd}>prod产品地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyRegisterAddressMid}>mid联系人注册地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyRegisterAddressAfter}>after联系人注册地址信息转码</Button>
    </div>
  },
  {
    title: '第二步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress2Info}>cust自然人户口所在地信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyMailAddressMid}>mid联系人通讯地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyMailAddressAfter}>after联系人通讯地址信息转码</Button>
    </div>
  }, {
    title: '第三步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress3Info}>cust注册地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyPostAddressMid}>mind联系人邮寄地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyPostAddressAfter}>after联系人邮寄地址信息转码</Button>
    </div>
  }, {
    title: '第四步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress4Info}>cust经营地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyProvinceAddressMid}>mid收付信息-对方省份地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyContactAddressAfter}>after联系人联系地址信息转码</Button>
    </div>
  }, {
    title: '第五步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress5Info}>cust联系人收件地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyCityAddressMid}>mid收付信息-对方城市地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyLeaseAddressAfter}>after法定代表人住所地信息转码</Button>
    </div>
  }, {
    title: '第六步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress6Info}>cust联系人常住详细地址信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyContactAddressMid}>mid联系人联系地址信息转码</Button>
    </div>
  }, {
    title: '第七步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress7Info}>cust联系人户口所在地信息转码</Button>
      <Button style={{ margin: '2px' }} onClick={modifyLeaseAddressMid}>mid法定代表人住所地信息转码</Button>

    </div>
  }, {
    title: '第八步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress8Info}>cust股本地址信息转码</Button>
    </div>
  }, {
    title: '第九步',
    button: <div>
      <Button style={{ margin: '2px' }} onClick={modifyAddress10Info}>cust法人注册地址信息转码</Button>

    </div>
  }, {
      title: '第十步',
      button: <div>
        <Button style={{ margin: '2px' }} onClick={modifyAddress11Info}>cust法人注册地址省市区信息转码</Button>

      </div>
    }]
  return (
    <div>
      <div style={{ width: '100%' }}>
        <div title="数据初始化">
          <Button style={{ margin: '2px' }} onClick={initOverdue}>租后迁移数据逾期初始化</Button>
          {/* <Button style={{ margin: '2px' }} onClick={copyrisk}>租前风险敞口刷新</Button>
          <Button style={{ margin: '2px' }} onClick={copyriskMid}>租中风险敞口刷新</Button> */}
          <Button style={{ margin: '2px' }} onClick={initMajorEvent}>租后重大事项流程初始化</Button>
          <Button style={{ margin: '2px' }} onClick={startCollProcess}>租后案件催收流程初始化</Button>
        </div>
        <div title="文件迁移">
          <Button style={{ margin: '2px' }} onClick={initFile}>签约管理签约进度文件迁移</Button>
          <Button style={{ margin: '2px' }} onClick={initCustFile}>客户信息资质文件迁移</Button>
          <Button style={{ margin: '2px' }} onClick={initAfterFile}>催收通知函文件迁移</Button>
          <Button style={{ margin: '2px' }} onClick={initAuthorizationFile}>授权书文件迁移</Button>
          <Button style={{ margin: '2px' }} onClick={initInquirerFile}>征信报告文件迁移</Button>
          <Button style={{ margin: '2px' }} onClick={initInvoiceFile}>定量销项票文件迁移</Button>
          <Button style={{ margin: '2px' }} onClick={initInvoiceTaskFile}>单个销项票文件迁移</Button>
          <Button style={{ margin: '2px' }} onClick={initAfterELettersFile}>电子发送函件文件迁移</Button>
        </div>
        <div>
          <Button style={{ margin: '2px' }} onClick={initProjDocList}>项目流程附件文档坑初始化</Button>
          <Button style={{ margin: '2px' }} onClick={initSuppAccessDocList}>供应商准入流程附件文档坑初始化</Button>
        </div>
        <div title="推送业财">
          <Button style={{ margin: '2px' }} onClick={pushContractEAS}>单笔合同推送业财</Button>
          <Button style={{ margin: '2px' }} onClick={queryCBSResult}>查询CBS支付结果</Button>
          <Button style={{ margin: '2px' }} onClick={splitCapital}>拆分朗视设备款</Button>
        </div>
      </div>
      <div class={'qyfilemanagelist'}>
        {/* <Button style={{ margin: '2px' }} onClick={handlezzwjFile}>客户管理资质文件迁移</Button>
            <Button style={{ margin: '2px' }} onClick={handlekhhtwjFile}>客户管理合作签约合同文件迁移</Button>
            <Button style={{ margin: '2px' }} onClick={handlexmwjFile}>项目授信文件资料迁移</Button>
            <Button style={{ margin: '2px' }} onClick={handlehtwjFile}>合同台账合同文件资料迁移</Button>
            <Button style={{ margin: '2px' }} onClick={handlehtdfwjFile}>合同台账单方文件资料迁移</Button>
            <Button style={{ margin: '2px' }} onClick={handleqywjFile}>签约管理签约进度文件迁移</Button> */}

        <div class={'qyfilemanagelist-left'}>
          <Steps current={state.current} onChange={(value) => state.current = value} direction={'vertical'} type={'default'} items={buttonList}></Steps>
        </div>
        <div class={'qyfilemanagelist-right'}>
          {buttonList[state.current]['button']}
          {/* <div title="客户地址转码">
            <Button style={{margin: '2px'}} onClick={modifyAddress1Info}>自然人邮寄地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyAddress2Info}>自然人户口所在地信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyAddress3Info}>注册地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyAddress4Info}>经营地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyAddress5Info}>联系人收件地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyAddress6Info}>联系人常住详细地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyAddress7Info}>联系人户口所在地信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyAddress8Info}>股本地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyAddress10Info}>法人注册地址信息转码</Button>
          </div>
          <div title="产品地址转码">
            <Button style={{margin: '2px'}} onClick={modifyAddressProd}>产品地址信息转码</Button>
          </div>
          <div title="租中地址转码">
            <Button style={{margin: '2px'}} onClick={modifyRegisterAddressMid}>联系人注册地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyMailAddressMid}>联系人通讯地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyPostAddressMid}>联系人邮寄地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyProvinceAddressMid}>收付信息-对方省份地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyCityAddressMid}>收付信息-对方城市地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyContactAddressMid}>联系人联系地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyLeaseAddressMid}>法定代表人住所地信息转码</Button>
          </div>
          <div title="租后地址转码">
            <Button style={{margin: '2px'}} onClick={modifyRegisterAddressAfter}>联系人注册地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyMailAddressAfter}>联系人通讯地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyPostAddressAfter}>联系人邮寄地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyContactAddressAfter}>联系人联系地址信息转码</Button>
            <Button style={{margin: '2px'}} onClick={modifyLeaseAddressAfter}>法定代表人住所地信息转码</Button>
          </div> */}
        </div>
      </div>

    </div>
  )
}

</script>
<style lang="less">
.qyfilemanagelist {
  display: flex;

  &-left {
    width: 10%
  }

  &-right {
    width: 90%
  }
}
</style>