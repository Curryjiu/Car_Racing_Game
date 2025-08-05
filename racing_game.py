import pygame
import random
import time
import os

# Initialize Pygame
pygame.init()
pygame.mixer.init()

# Screen settings
WIDTH, HEIGHT = 400, 600
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Trick Racer 3000")

# Colors
BLACK = (0, 0, 0)
GRAY = (100, 100, 100)
WHITE = (255, 255, 255)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)

# Load sounds (replace with local files or download from SoundJay)
try:
    engine_sound = pygame.mixer.Sound("car_engine.wav")  # Download from https://www.soundjay.com/mechanical/car-engine-1.mp3
    crash_sound = pygame.mixer.Sound("crash.wav")        # Download from https://www.soundjay.com/buttons/beep-02.mp3
except:
    print("Sound files not found. Please download car_engine.wav and crash.wav from SoundJay.")
    engine_sound = None
    crash_sound = None

# Game variables
player_car = {"x": WIDTH / 2 - 20, "y": HEIGHT - 60, "w": 40, "h": 60, "speed": 5}
road = {"y": 0, "speed": 4}
obstacles = []
score = 0
game_state = "playing"
breakdown_timer = 0
font = pygame.font.SysFont("Courier New", 24)

# Play engine sound
if engine_sound:
    engine_sound.play(-1)

# Game loop
clock = pygame.time.Clock()
running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        if event.type == pygame.KEYDOWN and game_state != "playing" and event.key == pygame.K_RETURN:
            # Reset game
            player_car["x"] = WIDTH / 2 - 20
            obstacles = []
            score = 0
            game_state = "playing"
            breakdown_timer = 0
            if engine_sound:
                engine_sound.play(-1)

    if game_state == "playing":
        # Handle controls
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT]:
            player_car["x"] -= player_car["speed"]
        if keys[pygame.K_RIGHT]:
            player_car["x"] += player_car["speed"]
        player_car["x"] = max(50, min(WIDTH - 50 - player_car["w"], player_car["x"]))

        # Random breakdown prank
        breakdown_timer += 1
        if breakdown_timer > 300 and random.random() < 0.02:
            game_state = "breakdown"
            if engine_sound:
                engine_sound.stop()
            if crash_sound:
                crash_sound.play()
            time.sleep(2)
            pygame.display.set_caption("LOL! Engine Failure!")
            time.sleep(1)
            pygame.display.set_caption("Trick Racer 3000")
            # Reset game
            player_car["x"] = WIDTH / 2 - 20
            obstacles = []
            score = 0
            game_state = "playing"
            breakdown_timer = 0
            if engine_sound:
                engine_sound.play(-1)

        # Spawn obstacles
        if random.random() < 0.05:
            obstacles.append({
                "x": random.uniform(50, WIDTH - 50 - 30),
                "y": -30,
                "w": 30,
                "h": 50,
                "speed": road["speed"] + random.uniform(1, 3)
            })

        # Update obstacles
        for obs in obstacles[:]:
            obs["y"] += obs["speed"]
            if (player_car["x"] < obs["x"] + obs["w"] and
                player_car["x"] + player_car["w"] > obs["x"] and
                player_car["y"] < obs["y"] + obs["h"] and
                player_car["y"] + player_car["h"] > obs["y"]):
                game_state = "gameover"
                if engine_sound:
                    engine_sound.stop()
                if crash_sound:
                    crash_sound.play()
                pygame.display.set_caption("TROLLED! You Crashed!")
                time.sleep(2)
                pygame.display.set_caption("Trick Racer 3000")
            if obs["y"] > HEIGHT:
                obstacles.remove(obs)

        # Update score
        score += 0.1

    # Draw
    screen.fill(BLACK)
    # Draw road
    pygame.draw.rect(screen, GRAY, (50, road["y"], WIDTH - 100, HEIGHT * 2))
    for i in range(10):
        pygame.draw.rect(screen, WHITE, (WIDTH / 2 - 10, (road["y"] + i * 100) % (HEIGHT + 100) - 100, 20, 50))
    road["y"] = (road["y"] + road["speed"]) % HEIGHT

    # Draw player car
    pygame.draw.rect(screen, RED, (player_car["x"], player_car["y"], player_car["w"], player_car["h"]))

    # Draw obstacles
    for obs in obstacles:
        pygame.draw.rect(screen, BLUE, (obs["x"], obs["y"], obs["w"], obs["h"]))

    # Draw score or status
    if game_state == "playing":
        score_text = font.render(f"Score: {int(score)}", True, GREEN)
        screen.blit(score_text, (10, 10))
    else:
        status_text = font.render("ENGINE FAILURE!" if game_state == "breakdown" else "CRASHED!", True, RED)
        screen.blit(status_text, (WIDTH / 2 - status_text.get_width() / 2, HEIGHT / 2))
        reset_text = font.render("Press ENTER to retry", True, GREEN)
        screen.blit(reset_text, (WIDTH / 2 - reset_text.get_width() / 2, HEIGHT / 2 + 50))

    pygame.display.flip()
    clock.tick(60)

pygame.quit()