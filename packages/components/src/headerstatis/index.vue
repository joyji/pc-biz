<template>
  <div class="flexBox" v-if="state.showHeader">
    <div class="leftBox">
      <div class="title">
        <span>{{ifR0202()}}</span>
        <span class="nav" @click="viewDetail">
          详情
          <Icon
            type="Icon-Pagination-Old-Nomal"
            style="font-size: 18px; color: rgba(0, 0, 0, 0.6)"
          ></Icon>
        </span>
      </div>
      <div class="data">
        <span class="value" :style="{color:result.controlRate.unAccepted>result.controlRate.unAcceptanceControlRate?'#F53F3F':'#00B42A'} "
          >{{ fmtPercent(result.controlRate.unAccepted)
          }}<span style="font-size: 13px">{{ ifValue(result.controlRate.unAccepted) }}</span></span
        >
        <span class="value withBoder" :style="{color:result.controlRate.unInvoiced>result.controlRate.unInvoiceControlRate?'#F53F3F':'#00B42A'} "
          >{{ fmtPercent(result.controlRate.unInvoiced)
          }}<span style="font-size: 13px">{{ ifValue(result.controlRate.unInvoiced) }}</span></span
        >
      </div>
      <div class="txt">
        <span class="desc">未验收控管率</span>
        <span class="desc">未开票控管率</span>
      </div>
    </div>
    <div class="rightBox">
      <div class="title">
        <span>待跟踪情况</span>
      </div>
      <div class="data">
        <span class="value"
          >{{ fmtInteger(result.tracking.unAccepted) }}<span class="unit">笔</span></span
        >
        <span class="value withBoder"
          >{{ fmtInteger(result.tracking.unInvoiced) }}<span class="unit">笔</span></span
        >
        <span class="value withBoder"
          >{{ fmtInteger(result.tracking.noLicence) }}<span class="unit">笔</span></span
        >
        <span class="value withBoder"
          >{{ getThousands(result.tracking.paymentUNCollected )
          }}<span class="unit">笔</span></span
        >
      </div>
      <div class="txt">
        <span class="desc">未验收</span>
        <span class="desc">未开票</span>
        <span class="desc">许可证未取得</span>
        <span class="desc">款项未全部收取</span>
      </div>
    </div>
  </div>
</template>
<script setup>
import { reactive, getCurrentInstance } from "vue";
import { Icon } from "../index";
import {bignum, cache} from "@amix/tools";
import {getPermissions} from "@amix/framework/src/lib/permissions";

const COMPONENT_NAME = "RoHeaderStatis";
defineOptions({
  name: COMPONENT_NAME,
});

const props = defineProps({
  goToDetail: {
    type: Function,
  },
});

const user = cache.getUser();

const _this = getCurrentInstance().proxy;
const state = reactive({
  showHeader: false,
});
const result = ref({});

//获取统计结果【模拟数据请求，真实接口待提供】
const getStatisResult = () => {
  if(getPermissions('D43')){
    _this.$rest.post("/follow/queryFollowOverview").then((res) => {
      if (res.code=='00000000') {
        let statisResult = {
          controlRate: {
            unAccepted: res.data.unAcceptanceRate,
            unAcceptanceControlRate:res.data.unAcceptanceControlRate,
            unInvoiced: res.data.unInvoiceRate,
            unInvoiceControlRate:res.data.unInvoiceControlRate,
          },
          tracking: {
            unAccepted: res.data.unAcceptanceCount,
            unInvoiced: res.data.unInvoiceCount,
            noLicence: res.data.unLicenseCount,
            paymentUNCollected: res.data.unPaymentCount,
          },
        };
        result.value = { ...statisResult };
        state.showHeader = true;
      } else {
        _this.$Message.error("获取统计结果失败");
      }
    }).catch((error) => {
      // 处理异常
    });
  }
};

//格式化整数，0 正常展示，undefined，null 展示为-
const fmtInteger = (num) => {
  if (num == 0) {
    return 0;
  } else {
    return num || "-";
  }
};

const fmtPercent = (num) => {
  if (num == 0) {
    return "--";
  } else {
    return num ? (num * 100).toFixed(2) : "--";
  }
};

const getThousands = (num) => {
  return bignum.thousands(num);
};

//详情
const viewDetail = () => {
  props.goToDetail();
};


const ifR0202 =() =>{
  return user.roles.some(x=>{return x.code==='R0202'}) ? '辖区控管率' :'控管率';
}

const ifValue= (value) =>{
  value = fmtPercent(value);
  if (value === '--') {
    return ''
  }
  return '%'
}


onMounted(() => {
  getStatisResult();
});
</script>
<style lang="less" scoped>
.flexBox {
  display: flex;
  padding: 0 20px;
  margin-top: 15px;
  justify-content: space-between;
  min-width: 1280px;

  .leftBox {
    background: url(./style/bg_left.png) repeat center center;
    background-size: 100% 100%;
    width: 33%;
    padding: 16px 16px 24px;
    border-radius: 4px;

    .value,
    .desc {
      width: 50%;
    }
  }

  .rightBox {
    background: url(./style/bg_right.png) repeat center center;
    background-size: 100% 100%;
    width: 66%;
    padding: 16px 16px 24px;
    border-radius: 2px;

    .value,
    .desc {
      width: 25%;
    }
  }
  .title {
    color: rgba(0, 0, 0, 0.9);
    font-size: 13px;
    display: flex;
    justify-content: space-between;
    font-weight: bold;
    align-items: center;
    cursor: initial;

    .nav {
      display: flex;
      align-items: center;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
      text-align: right;
      font-weight: normal;
      cursor: pointer;
    }
  }
  .data {
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-align: center;
    padding: 10px 0 0px;

    .value {
      font-size: 36px;
      font-weight: 700;
      color: rgba(0, 0, 0, 0.9);
      line-height: 36px;

      .unit {
        font-size: 13px;
        color: rgba(0, 0, 0, 0.6);
      }
    }
  }

  .withBoder {
    position: relative;
  }
  .withBoder:before {
    content: " ";
    position: absolute;
    display: inline-block;
    width: 1px;
    height: 50px;
    background-color: #c5d1ed;
    left: 0;
    top: 5px;
  }

  .txt {
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-align: center;

    .desc {
      font-size: 13px !important;
      font-weight: 400;
      color: rgba(0, 0, 0, 0.6);
      line-height: 19px;
    }
  }
}
</style>
