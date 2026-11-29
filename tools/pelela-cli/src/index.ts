import chalk from 'chalk'
import { Command } from 'commander'
import { addCommand } from './commands/add'
import { diagramCommand } from './commands/diagram'
import { initCommand } from './commands/init'
import { moveCommand } from './commands/move'
import { newCommand } from './commands/new'
import { renameCommand } from './commands/rename'
import { initializeI18n, t } from './utils/i18n'
import { getRequiredNodeVersion, isSupportedNodeVersion } from './utils/nodeVersion'
import { getCliVersion, notifyNewVersion } from './utils/version'

const { warn } = console

function validateNodeVersion(): void {
  const requiredNodeVersion = getRequiredNodeVersion()
  if (!isSupportedNodeVersion(process.version)) {
    warn(chalk.red.bold(`\n${t('errors.nodeVersion', { requiredVersion: requiredNodeVersion })}\n`))
    warn(chalk.red(`${t('errors.currentVersion', { currentVersion: process.version })}\n`))
    process.exit(1)
  }
}

async function main(): Promise<void> {
  await initializeI18n()
  validateNodeVersion()

  const program = new Command()

  program.name('pelela').description(t('cli.description')).version(getCliVersion())

  program
    .command('init [projectName]')
    .description(t('commands.init.description'))
    .option('-T, --testing', t('commands.init.options.testing'))
    .action(async (projectName: string | undefined, options: { testing: boolean }) => {
      try {
        await initCommand({ projectName, testing: options.testing })
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        warn(chalk.red.bold(`${t('errors.prefix')} `), chalk.red(errorMessage))
        process.exit(1)
      }
    })

  program
    .command('add <preset>')
    .description(t('commands.add.description'))
    .action((preset: string) => {
      try {
        addCommand({ preset })
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        warn(chalk.red.bold(`${t('errors.prefix')} `), chalk.red(errorMessage))
        process.exit(1)
      }
    })

  program
    .command('new <path/componentName>')
    .description(t('commands.new.description'))
    .option('--no-css', t('commands.new.options.noCss'))
    .option('-c, --component', t('commands.new.options.component'))
    .action(async (componentName: string, options: { css: boolean; component: boolean }) => {
      try {
        await newCommand({ componentName, css: options.css, component: options.component })
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        warn(chalk.red.bold(`${t('errors.prefix')} `), chalk.red(errorMessage))
        process.exit(1)
      }
    })

  program
    .command('rename <path/componentName> <newComponentName>')
    .description(t('commands.rename.description'))
    .action(async (oldComponentName: string, newComponentName: string) => {
      try {
        await renameCommand({ oldComponentName, newComponentName })
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        warn(chalk.red.bold(`${t('errors.prefix')} `), chalk.red(errorMessage))
        process.exit(1)
      }
    })

  program
    .command('move <path/sourceComponentName> <path/destinationComponentName>')
    .description(t('commands.move.description'))
    .action(async (source: string, destination: string) => {
      try {
        await moveCommand({ source, destination })
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        warn(chalk.red.bold(`${t('errors.prefix')} `), chalk.red(errorMessage))
        process.exit(1)
      }
    })

  program
    .command('diagram <path/componentName>')
    .description(t('commands.diagram.description'))
    .option('-o, --output <file>', t('commands.diagram.options.output'))
    .option('--types', t('commands.diagram.options.types'))
    .action(async (componentName: string, options: { output?: string; types?: boolean }) => {
      try {
        await diagramCommand({
          componentName,
          output: options.output,
          types: options.types,
        })
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        warn(chalk.red.bold(`${t('errors.prefix')} `), chalk.red(errorMessage))
        process.exit(1)
      }
    })

  await program.parseAsync(process.argv)

  await notifyNewVersion()
}

main().catch((error) => {
  warn(chalk.red.bold(`${t('errors.prefix')} `), chalk.red(String(error)))
  process.exit(1)
})
