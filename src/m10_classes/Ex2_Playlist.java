package m10_classes;

import check.Check;

/*
 * 10.2  Objects that hold objects
 *
 * A Song has a title and a length in seconds. A Playlist holds up to 100 songs in an array.
 *
 * - add(song) stores the song in the next free place
 * - totalSeconds() adds up the lengths
 * - longest() returns the longest Song, or null when the playlist is empty
 */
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
            // TODO
        }

        int totalSeconds() {
            return 0; // TODO
        }

        Song longest() {
            return null; // TODO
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
