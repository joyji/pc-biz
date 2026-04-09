<!--
 * @Author: xhan4
 * @Date: 2022-04-06 10:46:56
 * @LastEditTime: 2022-04-06 09:42:09
 * @LastEditors: xhan4
 * @Description:图片查看
-->
<template>
  <component :is="_renderImageCase"/>
</template>
<script lang="jsx" setup>
import {Button, ImageViewer} from "@amix/components"


let _this  = getCurrentInstance().proxy
const state = reactive({
  style: ''
})
const _buttonClick = () => {
  state.style = (state.style === '' ? 'none' : '')
}
const _imageChange = (num) => {
  _this.setImages([
    {
      url: '/showcase/pageoffice/show/caifutong.jpg',
      thumbnailUrl: '/showcase/pageoffice/show/caifutong.jpg',
      containSession: false,
      info: langData.base.appframe.showCase.wealthThrough,
      title: langData.base.appframe.showCase.idCard
    },
    {
      url: '/showcase/pageoffice/show/zhifubao.jpg',
      thumbnailUrl: '/showcase/pageoffice/show/zhifubao.jpg',
      containSession: false,
      info: langData.base.appframe.showCase.aliPay,
      title: langData.base.appframe.showCase.idCard
    },
    {
      url: '/showcase/pageoffice/show/fancanzheng1.jpeg',
      thumbnailUrl: '/showcase/pageoffice/show/fancanzheng1.jpeg',
      containSession: false,
      info: langData.base.appframe.showCase.housePropertyCardOne,
      title: langData.base.appframe.showCase.housePropertyCardOne
    },
    {
      url: '/showcase/pageoffice/show/fancanzheng2.jpeg',
      thumbnailUrl: '/showcase/pageoffice/show/fancanzheng2.jpeg',
      containSession: false,
      info: langData.base.appframe.showCase.housePropertyCardTwo,
      title: langData.base.appframe.showCase.housePropertyCardTwo
    },
    {
      url: '/showcase/pageoffice/show/gouchefapiao.jpeg',
      thumbnailUrl: '/showcase/pageoffice/show/gouchefapiao.jpeg',
      containSession: false,
      info: langData.base.appframe.showCase.purchaseInvoice,
      title: langData.base.appframe.showCase.purchaseInvoice
    },
    {
      url: '/showcase/pageoffice/show/goufanghetong1.jpeg',
      thumbnailUrl: '/showcase/pageoffice/show/goufanghetong1.jpeg',
      containSession: false,
      info: langData.base.appframe.showCase.contractBuyAHouse,
      title: langData.base.appframe.showCase.contractBuyAHouse
    },
    {
      url: '/showcase/pageoffice/show/shouruzhengmin.jpeg',
      thumbnailUrl: '/showcase/pageoffice/show/shouruzhengmin.jpeg',
      containSession: false,
      info: langData.base.appframe.showCase.incomeProof,
      title: langData.base.appframe.showCase.incomeProof
    },
    {
      url: '/showcase/pageoffice/show/shouruzhengmin.jpeg',
      thumbnailUrl: '/showcase/pageoffice/show/shouruzhengmin.jpeg',
      containSession: false,
      info: langData.base.appframe.showCase.incomeProof,
      title: langData.base.appframe.showCase.incomeProof
    },
    {
      url: `/showcase/pageoffice/show/${langData.base.appframe.showCase.beltAndRoad}1.jpg`,
      thumbnailUrl: `/showcase/pageoffice/show/${langData.base.appframe.showCase.beltAndRoad}1.jpg`,
      containSession: false,
      info: langData.base.appframe.showCase.beltAndRoad,
      title: langData.base.appframe.showCase.beltAndRoad
    },
    {
      url: `/showcase/pageoffice/show/${langData.base.appframe.showCase.worldMap}.jpg`,
      thumbnailUrl: `/showcase/pageoffice/show/${langData.base.appframe.showCase.worldMap}.jpg`,
      containSession: false,
      info: langData.base.appframe.showCase.worldMap,
      title: langData.base.appframe.showCase.worldMap
    },
    {
      url: `/showcase/pageoffice/show/${langData.base.appframe.showCase.helpYouJump}.gif`,
      thumbnailUrl: `/showcase/pageoffice/show/${langData.base.appframe.showCase.helpYouJump}.gif`,
      containSession: false,
      info: langData.base.appframe.showCase.helpYouJump,
      title: langData.base.appframe.showCase.helpYouJump
    }
  ].splice(0, 11 - (11 - num)), 0)
}
const didMount = ({setImages}) => {
  _this.setImages = setImages
}

const _renderImageCase = () => {
  return (
      <div>
        <Button class={'marginBtn'} onClick={_buttonClick}>{langData.base.appframe.showCase.accordingTo}</Button>
        <Button class={'marginBtn'} onClick={() => _imageChange(11)}>{langData.base.appframe.showCase.getPhoto}</Button>
        <Button class={'marginBtn'}
                onClick={() => _imageChange(1)}>{langData.base.appframe.showCase.getPicture}</Button>
        <Button class={'marginBtn'}
                onClick={() => _imageChange(2)}>{langData.base.appframe.showCase.getTwoImages}</Button>
        <div>
          {
            state.style === '' ? <ImageViewer didMount={didMount} width={800} height={600}/> : null
          }
        </div>
      </div>
  )
}
</script>
<style lang="less">

</style>
