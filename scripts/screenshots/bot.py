import json, random
from pypufferblow import Bot, BotOptions

token = json.load(open("/tmp/demo/bot.json"))["token"]
bot = Bot(BotOptions(instance="https://tidepool.example", token=token))

@bot.slash("tide", description="When is the next low tide?")
def tide(ctx, day: str = "today"):
    ctx.reply(f"Low tide {day}: 11:20, 0.4 m at the slipway.")

@bot.slash("roll", description="Roll a die")
def roll(ctx, sides: int = 6):
    ctx.reply(f"You rolled {random.randint(1, sides)}", private=True)

bot.run()
