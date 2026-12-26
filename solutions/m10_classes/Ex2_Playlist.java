package m10_classes;

import check.Check;

public class Ex2_Playlist {

    static class Song {
        final String title;
        final int seconds;

        Song(String title, int seconds) {
            this.title = title;
            this.seconds = seconds;
        }
    }

    static class Playlist {
        Song[] songs = new Song[100];
        int count = 0;

        void add(Song song) {
            songs[count] = song;
            count++;
        }

        int totalSeconds() {
            int total = 0;
            for (int i = 0; i < count; i++) total += songs[i].seconds;
            return total;
        }

        Song longest() {
            Song best = null;
            for (int i = 0; i < count; i++) {
                if (best == null || songs[i].seconds > best.seconds) best = songs[i];
            }
            return best;
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Playlist p = new Playlist();
        Check.equal("an empty playlist has no longest song", null, () -> p.longest());
        Check.equal("add three songs", 3, () -> {
            p.add(new Song("Intro", 60));
            p.add(new Song("Epic", 400));
            p.add(new Song("Pop", 180));
            return p.count;
        });
        Check.equal("total length", 640, () -> p.totalSeconds());
        Check.equal("longest title", "Epic", () -> p.longest().title);
        Check.done();
    }
}
