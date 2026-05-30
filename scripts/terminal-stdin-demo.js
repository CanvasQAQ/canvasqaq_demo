const readline = require('node:readline')

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
}

function ask(rl, question) {
  return new Promise((resolve) => {
    rl.question(question, resolve)
  })
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  })

  console.log(`${colors.bold}${colors.cyan}Terminal stdin demo${colors.reset}`)
  console.log('This script waits for line-oriented input from the terminal panel.')
  console.log()

  const confirm = String(await ask(rl, `${colors.yellow}Continue processing? [y/N] ${colors.reset}`)).trim().toLowerCase()
  if (confirm !== 'y' && confirm !== 'yes') {
    console.log(`${colors.red}Cancelled by input:${colors.reset} ${confirm || 'empty response'}`)
    rl.close()
    return
  }

  const choice = String(await ask(rl, 'Choose mode: 1) quick  2) detailed  > ')).trim()
  const name = String(await ask(rl, 'Enter a run label > ')).trim() || 'untitled-run'

  console.log()
  console.log(`${colors.green}Input received.${colors.reset}`)
  console.log('+-----------+----------------+')
  console.log('| field     | value          |')
  console.log('+-----------+----------------+')
  console.log(`| confirm   | ${confirm.padEnd(14)} |`)
  console.log(`| mode      | ${(choice === '2' ? 'detailed' : 'quick').padEnd(14)} |`)
  console.log(`| label     | ${name.slice(0, 14).padEnd(14)} |`)
  console.log('+-----------+----------------+')
  console.log()
  console.log(`${colors.bold}Finished stdin demo.${colors.reset}`)

  rl.close()
}

main().catch((error) => {
  console.error(`${colors.red}fatal:${colors.reset} ${error instanceof Error ? error.message : String(error)}`)
  process.exitCode = 1
})
