#!/usr/bin/env python3
"""Redraws the device screens shown on the website at three times the device's 360 px, so they stay sharp.

Layout copied from host simulator screenshots (360 x 360); icons and font come from the firmware
project, expected beside this one as ../tabletop_counter. Usage: python3 tools/hires_screens.py [out_dir]
"""
import importlib.util
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FIRMWARE = os.path.abspath(os.path.join(HERE, '../../tabletop_counter'))
FONT = os.path.join(FIRMWARE, 'managed_components/lvgl__lvgl/scripts/built_in_font/Montserrat-Medium.ttf')


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(FIRMWARE, 'tools/icons', name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


status, roles, dice = load('status_icons'), load('role_icons'), load('dice_shapes')

K = 4            # drawn at 4x, then reduced to OUT for smooth edges
OUT = 1080
BG, WHITE, ORANGE = '#101010', '#ffffff', '#ff9900'
RING, SEAT_NUM, SEAT_NAME, DIVIDER, TRACK = '#737573', '#9c9d9c', '#6b6d6b', '#313039', '#292831'


def s(v):
    return round(v * K)


def canvas():
    return Image.new('RGBA', (s(360), s(360)), BG)


def text(d, x, y, value, size, colour, anchor='mm'):
    d.text((s(x), s(y)), value, font=ImageFont.truetype(FONT, s(size)), fill=colour, anchor=anchor)


def icon(img, mask, x, y, colour):
    img.paste(Image.new('RGBA', mask.size, colour), (s(x) - mask.width // 2, s(y) - mask.height // 2), mask)


def arc(d, a0, a1, colour, radius=166, width=12):
    """Arc with round ends; radius is that of its centre line, angles clockwise from 3 o'clock."""
    r = radius + width / 2
    d.arc((s(180 - r), s(180 - r), s(180 + r), s(180 + r)), a0, a1, fill=colour, width=s(width))
    for a in (a0, a1):
        x = 180 + radius * math.cos(math.radians(a))
        y = 180 + radius * math.sin(math.radians(a))
        d.ellipse((s(x - width / 2), s(y - width / 2), s(x + width / 2), s(y + width / 2)), fill=colour)


def table(lives, num_y, num_size, name_y, name_size, poison=None, king=None):
    img = canvas()
    d = ImageDraw.Draw(img)
    n = len(lives)
    for i in range(n):
        a = math.radians(90 + 180 / n + i * 360 / n)
        d.line((s(180), s(180), s(180 + 141 * math.cos(a)), s(180 + 141 * math.sin(a))), fill=DIVIDER, width=s(1.6))
    for i, life in enumerate(lives):
        # each seat is drawn as if it were the bottom one, then turned clockwise to its place
        seat = Image.new('RGBA', img.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(seat)
        mine = i == 0
        half = 180 / n - 7
        if mine and life < 40:
            arc(sd, 90 - half, 90 + half, TRACK)
        arc(sd, 90 + half - 2 * half * min(1, life / 40), 90 + half, ORANGE if mine else RING)
        name, colour = 'P%d' % (i + 1), ORANGE if mine else SEAT_NAME
        if mine and poison:
            text(sd, 163, name_y, name, name_size, colour)
            icon(seat, status.render(status.poison, s(16)), 185, name_y, '#8bc34a')
            text(sd, 199, name_y, str(poison), name_size, '#8bc34a')
        else:
            text(sd, 180, name_y, name, name_size, colour)
        if i == king:
            icon(seat, roles.render(roles.crown, s(18)), 180, name_y - 18, '#f2c14e')
        text(sd, 180, num_y, str(life), num_size, WHITE if mine else SEAT_NUM)
        img.alpha_composite(seat.rotate(-i * 360 / n, resample=Image.BICUBIC, center=(s(180), s(180))))
    return img


def duel(values, full):
    """Two players facing each other: player 1 (selected) at the bottom, player 2 turned round at the top."""
    img = canvas()
    ImageDraw.Draw(img).line((s(60), s(180), s(300), s(180)), fill=DIVIDER, width=s(1.6))
    for i, value in enumerate(values):
        seat = Image.new('RGBA', img.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(seat)
        mine = i == 0
        arc(d, 7, 173, TRACK)
        if value:
            arc(d, 173 - 166 * min(1, value / full), 173, ORANGE if mine else RING)
        text(d, 180, 237, 'PLAYER %d' % (i + 1), 16, ORANGE if mine else SEAT_NAME)
        text(d, 180, 282, str(value), 48, WHITE if mine else SEAT_NUM)
        img.alpha_composite(seat.rotate(180 * i, resample=Image.BICUBIC, center=(s(180), s(180))))
    return img


def damage():
    img = canvas()
    d = ImageDraw.Draw(img)
    d.ellipse((s(8), s(8), s(352), s(352)), outline=TRACK, width=s(12))
    arc(d, -90, -90 + 360 * 5 / 21, '#00bed5')
    text(d, 127, 68, 'PLAYER 1', 16, ORANGE, 'lm')
    text(d, 214, 68, '35', 16, WHITE, 'lm')
    icon(img, status.render(status.commander, s(24)), 124, 106, '#00bed5')
    text(d, 145, 106, 'From P2', 24, '#00bed5', 'lm')
    text(d, 180, 191, '5', 110, WHITE)
    d.rounded_rectangle((s(149), s(240), s(211), s(268)), radius=s(14), fill='#202c20', outline='#8bd28b', width=s(2))
    text(d, 180, 254, '+5', 16, '#8bd28b')
    return img


def role():
    img = canvas()
    d = ImageDraw.Draw(img)
    green = '#8bc34a'
    d.rounded_rectangle((s(88), s(58), s(272), s(302)), radius=s(18), fill='#202429', outline=green, width=s(3))
    icon(img, roles.render(roles.bandit, s(72)), 180, 122, green)
    text(d, 180, 190, 'Bandit', 28, green)
    text(d, 180, 246, 'Kill the King.', 16, WHITE)
    return img


def dice_page():
    img = canvas()
    d = ImageDraw.Draw(img)
    teal = '#009688'
    ring = [(4, 180, 35, 39), (6, 294, 89, 89), (8, 322, 212, 212), (10, 243, 312, 312),
            (12, 117, 312, 312), (20, 38, 212, 212), (100, 66, 89, 89)]
    for kind, x, y, label_y in ring:
        icon(img, dice.shape(kind, s(48), s(2.2)), x, y, teal)
        text(d, x, label_y, 'D%d' % kind, 13 if kind == 100 else 15, WHITE)
    icon(img, dice.shape(20, s(54), s(2.4)), 180, 163, teal)
    text(d, 180, 163, '-', 22, WHITE)
    text(d, 180, 196, 'D20', 13, SEAT_NUM)
    return img


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../public/img/screen')
    os.makedirs(out, exist_ok=True)
    pages = {
        'table': table([35, 40, 40, 40], 300, 48, 259, 16, poison=2),
        'six': table([40, 50, 40, 40, 40, 40], 317, 29, 284, 15, king=1),
        'mtg': duel([14, 20], 20),
        'riftbound': duel([5, 3], 8),
        'lorcana': duel([12, 7], 20),
        'plakoro': duel([60, 120], 120),
        'damage': damage(),
        'role': role(),
        'dice': dice_page(),
    }
    for name, img in pages.items():
        img.convert('RGB').resize((OUT, OUT), Image.LANCZOS).save(os.path.join(out, name + '.png'), optimize=True)


if __name__ == '__main__':
    main()
