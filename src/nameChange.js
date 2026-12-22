function nameChange(name) {
    var details = name.split(',')
    return `${details[1].trim()} ${details[0].trim()}`
}

export default nameChange

// console.log(nameChange("Islam, Moosa"))