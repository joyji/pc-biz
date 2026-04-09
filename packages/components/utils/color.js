const initialColor = '#1677ff'

const getMainColor = () => {
    return window.getComputedStyle(document.documentElement)?.getPropertyValue('--primary')
}

export {
    initialColor,
    getMainColor,
}