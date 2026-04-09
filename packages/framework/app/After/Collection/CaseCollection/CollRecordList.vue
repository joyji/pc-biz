<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import CollRecordInfo from './CollRecordInfo';
import { cache } from "@amix/tools";
import { getPermissions } from "@/lib/permissions";

const _this = getCurrentInstance().proxy;

const props = defineProps(["param"]);

const user = cache.getUser();

const state = reactive({
  mobile: '',
  token: '',
  agent: '', // 员工工号 必传
  phone: '', // 分机号 必传
  custom: '', // 外呼自定义字段
  W: 0,
  connection: null,// 通话对象
  nowIndex: null,// 标记当前通话索引
});



const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: "更新催记",
      type: "primary",
      disabled: props.param.readOnly,
      onClick: updateRecord,
    },
  ]);
  _this.volist.addButton([
    {
      name: "删除",
      type: 'primary',
      disabled: props.param.readOnly,
      onClick: deleteRecord,
    },
  ]);
  _this.volist.setColumnTemplate('feedback', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
  _this.volist.setColumnTemplate('litigationDetail', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
  _this.volist.setColumnTemplate('salaryPayStatus', (text, record, i) => {
    return (
      <Tooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
  _this.volist.setColumnTemplate("fileId", (text, record, i) => {
    return (
      <div>
        <Download
          action={`/collection/case/downloadCollFile/${record.fileId}`}
          disabled={!record.fileId}
          name="下载"
        />
      </div>
    )
  })
  _this.volist.setColFixed(["operation"], 'left');
};
const contactFormReady = (volist) => {
  _this.contactVolist = volist;
  _this.contactVolist.addButton([
    {
      name: "添加催记",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      disabled: props.param.readOnly,
      onClick: add,
    },
  ]);
};



/**
 * 案件催收-新增催记
 */
const add = () => {
  const selectedRow = _this.contactVolist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$rest.post(`/collection/combine/case/addCaseCollRecordTemp/${props.param.id}/${props.param.contractId}/${props.param.rentPlanId}`, selectedRow, null, 'after')
    .then((res) => {
      if (res !== null) {
        _this.$Message.success("新增成功");
        tableRefresh()
        const element = document.getElementById('recordRef');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
};

const dataReady = async () => {
  if (getPermissions('D44') && getPermissions('D45')) {
    _this.volist.setColumnVisible("operation", true);
  const row = _this.volist.getData();
  row.forEach(record => {
    if (record.detailsId === null || record.detailsId === "") {
      _this.volist.setColumnTemplate('operation', (text, row, i) => {
        if (row.__key === record.__key) {
          return (<div style={{ textAlign: 'center' }}>
            {state.connection || i === state.nowIndex ? <a onClick={(e) => {
              e.stopPropagation()
            }} style="text-decoration: none; cursor: default; opacity: 0.2" target="_Blank">{'拨号'}</a> : <a onClick={(e) => {
              e.stopPropagation()
              callPhone(record, i)
            }}>{'拨号'}</a>}&nbsp;&nbsp;
            {state.connection && i === state.nowIndex ? <a onClick={(e) => {
              e.stopPropagation()
              hangUpConnection()
            }}>{'挂断'}</a> : <a onClick={(e) => {
              e.stopPropagation()
            }} style="text-decoration: none; cursor: default; opacity: 0.2" target="_Blank">{'挂断'}</a>}
          </div>
          )
        }
      })
    } else {
      _this.volist.setColumnTemplate('operation', (text, row, i) => {
        if (row.__key === record.__key) {
          return (<div style={{ textAlign: 'center' }}>
            <a onClick={(e) => {
              e.stopPropagation()
            }} style="pointer-events: none; text-decoration: none; cursor: default; opacity: 0.2" target="_Blank">{'拨号'}</a>&nbsp;&nbsp;
            <a onClick={(e) => {
              e.stopPropagation()
            }} style="pointer-events: none; text-decoration: none; cursor: default; opacity: 0.2" target="_Blank">{'挂断'}</a>
          </div>
          )
        }
      })
    }
  });
}else{
  _this.volist.setColumnVisible("operation", false);
}
};

const updateRecord = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  if (selectedRow.detailsId !== null && selectedRow.detailsId !== "") {
    _this.$Message.error("该记录已保存，不可修改！");
    return;
  }
  if (selectedRow.followUserId !== user.id) {
    _this.$Message.error("只可修改本人新增的催收记录！");
    return;
  }
  _this.$openModal(<CollRecordInfo id={selectedRow.id} />, {
    defaultButton: true,
    title: "修改催收记录详情",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save()
        .then((data) => {
          tableRefresh();
          modal.close();
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => { },
  });
};

const deleteRecord = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  if (selectedRow.detailsId !== null && selectedRow.detailsId !== "") {
    _this.$Message.error("该记录已保存，无法删除！");
    return;
  }
  if (selectedRow.followUserId !== user.id) {
    _this.$Message.error("只可删除本人新增的催收记录！");
    return;
  }
  if (selectedRow.callTime) {
    _this.$Message.error("该记录已拨打电话，无法删除！");
    return;
  }
  _this.volist.deleteRows(_this.volist.getSelectedRows());
};



const tableRefresh = () => {
  _this.volist.refresh();
};

const ctiObj = {}
/**
 * 拨号
 * callee 被叫号码
 * relay 主叫号码（中继号）
 * custom 自定义字段
 */
const callout = () => {
  // 外呼
  state.connection
    .Callout({
      callee: state.mobile,
      relay: ctiObj.caller,
      custom: state.custom,// 当前数据的ID
    })
    .then(function (res) {
      console.log(res)
    })
    .catch(function (error) {
      console.log(error)
    })
}
// 挂断
const hangUpConnection = () => {
  // 挂机
  if (state.connection) {
    state.nowIndex = null;
    state.connection
      .Hangup()
      .then(function (res) {
        console.log(res)
        state.connection = null
      })
      .catch(function (error) {
        console.log(error)
      })
  }
}

const checkIn = () => {
  // 签入
  state.connection
    .Login()
    .then(function (res) {
      console.log(res)
      setTimeout(() => {
        callout()
      }, 500)
    })
    .catch(function (error) {
      console.log(error)
    })
}

/**
 * 拿到token进行电话拨打
 */
const init = async() => {
  let env = ''
  let globalConfig = {}
  if (process.env.NODE_ENV == 'production') {
  env = process.env.INJECT.vueAppEnv
  globalConfig = await import(`../../../../global.${env}.json`)
  }
  // eslint-disable-next-line new-cap
  state.connection = new zhaokun.cti({ 
    webrtc: true, // true 浏览器电话; false 话机 默认true
    token: state.token, // access_token 必传
    agent: state.agent || "", // 员工工号 必传
    phone: state.phone || "", // 分机号 必传
    sip: {
      url: globalConfig?.zhaokunConfig?.sipUrl || "wss://sip-dev.ukayun.com:7443", // 话机注册地址 必传
    },
    url: globalConfig?.zhaokunConfig?.socketUrl || "https://cti-cloud-dev.ukayun.com/wss/esl", // websocket连接地址 必传
    // audio: {
    // 	ringing: "", // 自定义 客户端振铃音 非必传
    // 	hangup: "", // 自定义 客户端挂断音 非必传
    // },
    debug: true, // 调试日志 非必传
  })

  // const info = connection.GetInfo()
  state.connection
    .Start()
    .then(function (res) {
    })
    .catch(function (error) {
      console.log(error)
    })

  /**
   * 处理异常
   */
  state.connection.on("Error", function (obj) {
    const code = obj.code
    const error = obj.error
    // 坐席账号不存在
    if (code === 110) {
      ctiObj.sign = ""
    }
    // 坐席未绑定手机号码
    if (code === 129) {
      ctiObj.sign = ""
    }
    // 手机号码格式不正确
    if (code === 128) {
      ctiObj.sign = ""
    }
    // 外显号码不存在
    if (code === 202) {
      ctiObj.sign = ""
    }
    console.log("Error", code, error)
  })

  /**
   * 	坐席签入 回调
   *	@param {Object} obj
   *	@property	{int} agent 坐席工号
   * */
  state.connection.on("Login", function (obj) {
    console.log("签入成功[Login]：" + obj.agent)
  })

  /**
   * 	签出 回调
   *	@param {Object} obj
   *	@property	{int} agent 坐席工号
   * */
  state.connection.on("Logout", function (obj) {
    console.log("签出成功[Logout]：" + obj.agent)
    modifyState("0")
  })

  /**
   * 	取消三方通话 回调
   *	@param {Object} obj
   *	@property {string} caller 主叫号码
   *	@property {string} callee 被叫号码
   * */
  state.connection.on("ThreeWayCancel", function (obj) {
    const callerNumber = obj.callerNumber
    const calleeNumber = obj.calleeNumber
    console.log("取消三方[ThreeWayCancel]：", callerNumber, calleeNumber)
    ctiObj.currentTransferTypeBack = ""
    changeHeaderStatus({
      phoneNumber: true, // 呼入/呼出号码
      hangUp: true, // 挂断
      holdOn: true, // 保持
      transfer: true, // 转接
      enquire: true, // 询问
      trilateral: true, // 三方
      evaluate: true, // 评价
      enquireStart: true, // 开始询问
      // enquireCancel:true,// 取消询问
      trilateralStart: true, // 开始三方
      // trilateralCancel:true,// 取消三方
    })
  })

  /**
   * 	取消询问/被询问挂断 回调
   *	@param {Object} obj
   *	@property {string} caller 主叫号码
   *	@property {string} callee 被叫号码
   * */
  state.connection.on("AskCancel", function (obj) {
    const callerNumber = obj.callerNumber
    const calleeNumber = obj.calleeNumber
    console.log("取消询问[AskCancel]：", callerNumber, calleeNumber)
    ctiObj.currentTransferTypeBack = ""
    changeHeaderStatus({
      phoneNumber: true, // 呼入/呼出号码
      hangUp: true, // 挂断
      holdOn: true, // 保持
      transfer: true, // 转接
      enquire: true, // 询问
      trilateral: true, // 三方
      evaluate: true, // 评价
      enquireStart: true, // 开始询问
      // enquireCancel:true,// 取消询问
      trilateralStart: true, // 开始三方
      // trilateralCancel:true,// 取消三方
    })
  })

  /**
   * 	确定询问 回调
   *	@param {Object} obj
   *	@property {string} caller 主叫号码
   *	@property {string} callee 被叫号码
   * */
  state.connection.on("AskTransfer", function (obj) {
    const callerNumber = obj.callerNumber
    const calleeNumber = obj.calleeNumber
    console.log("确定询问[AskTransfer]：", callerNumber, calleeNumber)
    ctiObj.currentTransferTypeBack = ""
    ctiObj.currentTransferType = ""
    changeHeaderStatus({
      phoneNumber: true, // 呼入/呼出号码
      hangUp: true, // 挂断
      holdOn: true, // 保持
      transfer: true, // 转接
      enquire: true, // 询问
      trilateral: true, // 三方
      evaluate: true, // 评价
      enquireStart: true, // 开始询问
      // enquireCancel:true,// 取消询问
      trilateralStart: true, // 开始三方
      // trilateralCancel:true,// 取消三方
    })
  })

  /**
   * 	呼出客户振铃/询问或者三方坐席振铃 回调
   *	@param {Object} obj
   *	@property {string} transferType 转接类型
   *	@property {string} transferFrom 转接来源
   * */
  state.connection.on("RingBack", function (obj) {
    const transferType = obj.transferType
    const transferNumber = obj.transferNumber
    console.log("回铃[RingBack]：", transferType, transferNumber)
    ctiObj.currentTransferTypeBack = transferType
    if (transferType === "outbound") {
      //  window.open(ctiObj.popScreen,'_blank')
      changeHeaderStatus({
        hangUp: true, // 挂断
      })
    } else if (transferType === "consult") {
      changeHeaderStatus({
        phoneNumber: true, // 呼入/呼出号码
        hangUp: true, // 挂断
        enquire: true, // 询问
        enquireCancel: true, // 取消询问
      })
    } else if (transferType === "treeway") {
      changeHeaderStatus({
        phoneNumber: true, // 呼入/呼出号码
        hangUp: true, // 挂断
        // holdOn:true, // 保持
        trilateral: true, // 三方
        trilateralCancel: true, // 取消三方
      })
    } else {
      console.log("RingBack", "没有对应的类型")
    }
  })

  /**
   * 	呼入坐席振铃/呼出坐席振铃 回调
   *	@param {Object} obj
   *	@property {string} customer 客户号码
   *	@property {int} callType 类型(0呼出1呼入)
   *	@property {string} transferType 转接类型(blind盲转，consult询问，treeway三方，answered IP话机(自动应答), “” 空字符是正常呼入呼出振铃)
   *	@property {string} transferFrom 转接来源
   *	@property {string} relayNumber 中继号码(呼入判断来源)
   *	@property {string} callID 电话ID(坐席UUID)
   *	@property {string} dialogId 对话ID(机器人)
   * */
  // 注意：transferType为answered是IP话机直接呼叫，IP话机已处于应答状态，所以客户端不需要应答
  state.connection.on("Ringing", function (obj) {
    const custom = obj.customer
    const callType = obj.callType
    const transferType = obj.transferType
    const transferFrom = obj.transferFrom
    const relayNumber = obj.relayNumber
    console.log("振铃[Ringing]：", custom, callType, transferType, transferFrom, relayNumber)
    ctiObj.currentPhone = custom // 手机号
    ctiObj.callType = callType // 类型(0呼出1呼入)
    ctiObj.currentTransferType = transferType // 转接类型(blind盲转，consult询问，treeway三方，answered IP话机(自动应答), “” 空字符是正常呼入呼出振铃)
    ctiObj.currentSeatPhone = transferFrom // 坐席号码

    if (transferType === "answered") {
      // 话机直接呼出
      changeHeaderStatus({
        hangUp: true, // 挂断
      })
    } else if (["answer", "blind", "consult", "treeway"].indexOf(transferType) !== -1) {
      if (ctiObj.webrtc) {
        // WEBRTC
        changeHeaderStatus({
          phoneNumber: true, // 呼入/呼出号码
          callNotification: true, // 来电通知
          hangUp: true, // 挂断
        })
      } else {
        // 话机
        changeHeaderStatus({
          phoneNumber: true, // 呼入/呼出号码
          hangUp: true, // 挂断
          callNotification: true, // 来电通知
          callNotificationAnswer: false, // 来电通知接听
        })
      }
    } else if (transferType == null || transferType === "") {
      // 正常呼出，呼入(记忆分配，直线呼叫)
      if (ctiObj.sign === 1) {
        changeHeaderStatus({
          phoneOut: true, // 手机签出
        })
      } else if (ctiObj.webrtc && callType === "0") {
        // webrtc 呼出
        answer()
        changeHeaderStatus({
          hangUp: true, // 挂断
        })
      } else if (ctiObj.webrtc && callType === "1") {
        // webrtc 呼入
        changeHeaderStatus({
          callNotification: true, // 来电通知
          hangUp: true, // 挂断
        })
      } else if (!ctiObj.webrtc && callType === "1") {
        // 呼入 话机
        changeHeaderStatus({
          phoneNumber: true, // 呼入/呼出号码
          hangUp: true, // 挂断
          callNotification: true, // 来电通知
          callNotificationAnswer: false, // 来电通知接听
        })
      }
    }
  })

  /**
   * 	切换状态 回调
   *	@param {Object} obj
   *	@property {int} state 状态码
   *	 						// 离线 0
   *							// 空闲 1 (该状态可以呼出和呼入)
   *							// 忙碌 2 (该状态不能呼入)
   *							// 小休 3 (该状态不能呼入)
   *							// 振铃 4 (该状态不能呼入)
   *							// 通话 5 (该状态不能呼入)
   *							// 保持 6 (该状态不能呼入)
   *							// 后处理 7(该状态可以呼出，不能呼入)
   *	@property {int} changeTime 状态时间
   *	@property {int} currentTime 当前时间
   * */
  state.connection.on("ChangeState", function (obj) {
    // state4代表成功振铃，客户未接听或者挂断
    // if(obj.state === 4){
    //   sendData('0')
    // }
    // state5代表客户成功接听电话
    if (obj.state === '5') {
      sendData()
    }
    console.log("坐席状态改变[ChangeState]：" + obj.state)
    modifyState(obj.state)
  })

  /**
   * 	挂机 回调
   * */
  state.connection.on("Hangup", function () {
    console.log("挂机[Hangup]")
    // 初始化默认值
    ctiObj.currentRinging = ""
    ctiObj.currentRingingBack = ""
    ctiObj.currentPhone = ""
    ctiObj.currentSeatPhone = ""
    ctiObj.transferCallee = ""
    ctiObj.enquireCallee = ""
    ctiObj.trilateralCallee = ""
    ctiObj.callType = ""
    ctiObj.currentTransferType = ""
    ctiObj.currentTransferTypeBack = ""
    changeHeaderStatus({
      checkOut: true, // 签出
      telephone: true, // 电话
      relayNumber: true, // 主叫号码
    })
  })

  /**
   * 	获取外显号码列表 回调
   *	@param {Array} list
   *	@property {int} id
   *	@property {string} relayNumber 外显号码
   *	@property {string} relay400 400号码
   * */
  state.connection.on("RelayList", function (list) {
    ctiObj.caller = list[0].relayNumber
    console.log("中继号[RelayList]：", list)
  })

  /**
   * 	企业在线坐席 回调
   *	@param {Array} list 在线坐席列表
   *	@property {Array} agents
   *		@property {int} agent 工号
   *		@property {string} agentDN 分机号码
   *		@property {string} customer 客户号码
   *		@property {int} state 状态
   *		@property {int} changeTime 状态时间
   *		@property {string} mobile 手机签入
   *		@property {boolean} app App登录
   *		@property {boolean} web Web登录
   *  @property {int} time 系统的当前时间
   * */
  state.connection.on("OnlineAgent", function (list) {
    console.log("在线坐席[OnlineAgent]", list)
  })

  /**
   * 连接断开 回调
   * */
  state.connection.on("Close", function () {
    console.log("断开连接[Close]")
    // connection = null
  })

  // 连接成功
  state.connection.on("Connected", function () {
    console.log("连接成功[Connected]")
    checkIn()
  })
}


// 外呼成功回调
const sendData = () => {
  _this.$rest.post(`/collection/combine/case/saveCallOutRecord/${state.custom}`, {}, null, 'after').then((data) => {
    console.log(data)
    tableRefresh();
  }).catch(error => {
    console.log(error)
  });
}

// 获取token，自定义custom
// 案件催收-催收案件跟进-拨号
const initData = () => {
  _this.$rest.post(`/collection/combine/case/getZkiccsAccessToken`, {}, null, 'after').then((data) => {
    state.token = data?.data;
    _this.$rest.get(`/collection/combine/case/getZkiccsCallConfigByUserId`, {}, null, 'after').then((res) => {
      if(res){
    state.agent = res?.data?.otkId;
    state.phone = res?.data?.extensionNumber;
    init()
    }
  }).catch(error => {
    console.log(error)
    state.nowIndex = null;
  });
  }).catch(error => {
    console.log(error)
    state.nowIndex = null;
  });
}

const callPhone = (record, index) => {


  // 提示，是否停催
  if ('Y' === record.stopCollLag) {
    // 提示，是否停催
    _this.$Modal.confirm({
      title: '提示',
      content: '当前催收任务状态为停催，请修改“是否停催”字段后，再拨打。',
      okText: '确定',
      onOk: () => {
        callPhoneFun(record, index);
      }
    });
  } else {
    callPhoneFun(record, index);
  }


}

const callPhoneFun = (record, index) => {
  state.record = record;
  state.mobile = record.phone; // 外呼号码
  state.custom = record.id; // 获取临时催记表的主键ID作为外呼自定义字段
  // 判断是否连接耳机
  // 校验手机号
  const reg = /^1\d{10}$/;
  const match = new RegExp(reg);
  if (record.phone) {
    if (match.test(record.phone)) {
      // 拨号时调用接口
      // 判断台式机是否连接耳机
      if (navigator?.mediaDevices) {
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(function (stream) {
              // 获取音频轨道
              const audioTracks = stream.getAudioTracks();
              // 判断是否有音频轨道
              if (audioTracks.length > 0) {
                // 判断音频轨道是否已静音,获取token进行电话拨打
                state.nowIndex = index;
                initData();
              } else {
                _this.$Message.info('请接入耳机！');
                console.log("未检测到耳机");
              }
              // 关闭媒体流
              stream.getTracks().forEach(function (track) {
                track.stop();
              });
            })
            .catch(function (error) {
              if (error && error.message) {
                if (error.message === 'Requested device not found') {
                  _this.$Message.info('请接入耳机！');
                } else {
                  _this.$Message.info(error.message);
                }
              } else {
                _this.$Message.info(error);
              }
            });
      } else {
        initData();
      }
    } else {
      _this.$Message.info('手机号格式不正确！');
    }
  } else {
    _this.$Message.info('手机号为空！');
  }
}

const previewAudio = () => {
  _this.$rest.get(`/collection/case/getRecordFileUrl/${'1'}`, {}, null, 'after')
    .then((data) => {
      if (!data) {
        _this.$Message.error("获取录音文件异常！");
        return;
      }
      const audioUrl = data.data;
      _this.$openModal(<Audio audioUrl={audioUrl} autoPlay={true} />, {
        defaultButton: true,
        title: "录音预览",
        width: 400,
        onOk: (modal) => {
          modal.close();
        },
      });
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
}
const render = () => {
  return (
    <div>
      <div>
        <Fieldset legend="联系人信息">
          <DataTable dataFormId="collection-CustContactList"
            formReady={contactFormReady}
            contextPath="after"
            params={{
              payer: props.param.record.custId ? props.param.record.custId : props.param.payer
            }}
          />
        </Fieldset>
      </div>

      <div>
        <Fieldset legend="本次催收记录">
          <div ref={instance => _this.establish = instance} id="recordRef">
            <DataTable dataFormId="collection-CaseCollectionRecordList"
              formReady={formReady}
              dataReady={dataReady}
              contextPath="after"
              params={{
                id: props.param.id
              }}
            />
          </div>
        </Fieldset>
      </div>
    </div>
  );
};
defineExpose({
  tableRefresh
});
</script>
